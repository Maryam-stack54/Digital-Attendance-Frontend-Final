import DataTable from "../components/DataTable";
import { Clock, CalendarCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";

const columns = [
  {
    key: "employeeId",
    label: "ID",
    render: (row) => (
      <span className="font-mono text-[10px] font-black text-slate-400">
        #{row.employeeId}
      </span>
    ),
  },
  {
    key: "employeeName",
    label: "Name",
    render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 border border-slate-200">
          {row.employeeName?.charAt(0)}
        </div>
        <span className="font-bold text-slate-800 tracking-tight">
          {row.employeeName}
        </span>
      </div>
    ),
  },
  {
    key: "timeIn",
    label: "Clock-In",
    render: (row) => (
      <div className="flex items-center gap-2">
        <Clock className="w-3 h-3 text-slate-300" />
        <span className="font-mono text-xs font-bold text-slate-600">
          {row.timeIn || "--:--"}
        </span>
      </div>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => {
      const statusStyles = {
        Absent: "bg-rose-50 text-rose-600 border-rose-100",
        Late: "bg-amber-50 text-amber-600 border-amber-100",
        Early: "bg-indigo-50 text-indigo-600 border-indigo-100",
        Present: "bg-emerald-50 text-emerald-600 border-emerald-100",
      };

      return (
        <span
          className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
            statusStyles[row.status] ||
            "bg-slate-50 text-slate-600 border-slate-100"
          }`}
        >
          {row.status}
        </span>
      );
    },
  },
];

export default function Attendance() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const API = "http://localhost:5000/api/hr";

  const fetchAttendance = async (pageNumber = 1) => {
    try {
      const res = await axios.get(`${API}/attendance`, {
        params: {
          page: pageNumber,
          limit: 10, 
        },
      });

      setAttendanceRecords(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setPage(pageNumber);
    } catch (err) {
      console.log("Attendance fetch error:", err.message);
      setAttendanceRecords([]);
    }
  };

  useEffect(() => {
    fetchAttendance(1);
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-[0.3em]">
            <CalendarCheck className="w-4 h-4" />
            Real-time Logs
          </div>

          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
            Attendance Registry
          </h1>

          <p className="text-slate-500 text-sm font-medium">
            Reviewing clock-in events for the day.
          </p>
        </div>
      </div>

      {/* DataTable */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden"
      >
        <div className="p-4 md:p-6">
          <DataTable
            data={attendanceRecords}
            columns={columns}
            searchKeys={["employeeId", "employeeName"]}
          />
        </div>
      </motion.div>

      
      <div className="flex justify-center gap-4">
        <button
          onClick={() => fetchAttendance(page - 1)}
          disabled={page === 1}
          className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-bold disabled:opacity-40"
        >
          Prev
        </button>

        <span className="text-xs font-bold text-slate-500">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => fetchAttendance(page + 1)}
          disabled={page === totalPages}
          className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-bold disabled:opacity-40"
        >
          Next
        </button>
      </div>

      {/* Live Indicator Footer */}
      <div className="flex justify-center">
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>

          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            Syncing with terminal server...
          </span>
        </div>
      </div>
    </div>
  );
}