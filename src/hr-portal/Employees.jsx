"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable from "../components/DataTable";
import { Users } from "lucide-react";
import { motion } from "framer-motion";
import axios from "axios";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  
  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:5000/employeeList?page=${page}&limit=10`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const formatted = (res.data.data || []).map((emp) => ({
        id: emp.staffId || "N/A",
        name: emp.name || "Unnamed Staff",
        unit: emp.unit || "—",
        department: emp.department || "—",
        email: emp.email || "—",
        attendanceRate: emp.attendancePercentage ?? 0
      }));

      setEmployees(formatted);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
      setError("Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const columns = [
    {
      key: "id",
      label: "ID",
      render: (row) => (
        <span className="font-mono text-[10px] font-bold text-slate-400">
          #{row.id}
        </span>
      )
    },
    {
      key: "name",
      label: "Employee",
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 leading-none">
            {row.name}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider mt-1">
            {row.unit}
          </span>
        </div>
      )
    },
    {
      key: "department",
      label: "Dept.",
      render: (row) => (
        <span className="inline-flex px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest">
          {row.department}
        </span>
      )
    },
    {
      key: "email",
      label: "Contact Info",
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-slate-600 text-xs font-medium">
            {row.email}
          </span>
        </div>
      )
    },
    {
      key: "attendanceRate",
      label: "Performance %",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 w-12 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
            <div
              style={{ width: `${row.attendanceRate}%` }}
              className={`h-full transition-all duration-1000 ${
                row.attendanceRate > 85
                  ? "bg-emerald-500"
                  : "bg-amber-500"
              }`}
            />
          </div>
          <span className="font-black text-blue-600 text-sm">
            {row.attendanceRate}%
          </span>
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <div className="p-10 text-slate-500 font-medium">
        Loading employees...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-red-500 font-medium">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-[0.3em]">
            <Users className="w-4 h-4" /> Human Resources
          </div>

          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Employees Directory
          </h1>

          <p className="text-slate-500 font-medium italic text-sm">
            Displaying{" "}
            <span className="text-slate-900 font-bold">
              {employees.length}
            </span>{" "}
            records (Page {page} of {totalPages})
          </p>
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden"
      >
        <div className="p-4 md:p-6 overflow-x-auto">
          <DataTable
            data={employees}
            columns={columns}
            searchKeys={["name", "id"]}
          />
        </div>
      </motion.div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4">
        <button
          onClick={() => setPage((prev) => prev - 1)}
          disabled={page === 1}
          className="px-4 py-2 bg-slate-200 rounded-lg disabled:opacity-40"
        >
          Prev
        </button>

        <span className="text-sm font-bold text-slate-600">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => setPage((prev) => prev + 1)}
          disabled={page === totalPages}
          className="px-4 py-2 bg-slate-200 rounded-lg disabled:opacity-40"
        >
          Next
        </button>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <span className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          Optimal (85%+)
        </span>

        <span className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          Action Required
        </span>
      </div>
    </div>
  );
}