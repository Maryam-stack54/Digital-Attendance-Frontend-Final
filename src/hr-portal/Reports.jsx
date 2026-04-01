import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Calendar,
  BarChart3,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; 

export default function Reports() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);

        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const [weeklyRes, monthlyRes] = await Promise.all([
          axios.get("http://localhost:5000/weeklyReport", config),
          axios.get("http://localhost:5000/monthlyReport", config),
        ]);

        setWeeklyData(weeklyRes?.data?.data || []);
        setMonthlyData(monthlyRes?.data?.data || []);
      } catch (err) {
        console.log(err?.response?.data || err.message);
        toast.error("Failed to load reports");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [token]);

  
  const weeklyReport = useMemo(() => {
    return (weeklyData || []).map((r) => ({
      id: r.staffId || "N/A",
      name: r.name || "Unknown Staff",
      days: dayLabels.map((d) => r[d] || "A"),
      rate: Number(r.rate?.toString().replace("%", "")) || 0,
    }));
  }, [weeklyData]);

  
  const monthlyReport = useMemo(() => {
    return (monthlyData || []).map((r) => ({
      id: r.staffId || "N/A",
      name: r.name || "Unknown Staff",
      present: r.daysPresent ?? 0,
      absent: r.daysAbsent ?? 0,
      rate: Number(r.rate?.toString().replace("%", "")) || 0,
    }));
  }, [monthlyData]);

  
  const currentWeek = Math.ceil(
    (new Date().getDate() + new Date().getDay()) / 7
  );

  
  const downloadWeeklyPDF = () => {
    const doc = new jsPDF();
    doc.text("Weekly Attendance Report", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [["Name", ...dayLabels, "Rate"]],
      body: weeklyReport.map((r) => [
        r.name,
        ...r.days,
        `${r.rate}%`,
      ]),
    });

    doc.save("weekly-report.pdf");
    toast.success("Weekly report downloaded");
  };

  const downloadMonthlyPDF = () => {
    const doc = new jsPDF();
    doc.text("Monthly Attendance Report", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [["Name", "Present", "Absent", "Rate"]],
      body: monthlyReport.map((r) => [
        r.name,
        r.present,
        r.absent,
        `${r.rate}%`,
      ]),
    });

    doc.save("monthly-report.pdf");
    toast.success("Monthly report downloaded");
  };

  
  if (loading) {
    return (
      <div className="p-10 text-slate-500 font-bold">
        Loading reports...
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">

      {/* HEADER (UNCHANGED) */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900">
            Analytics & Reports
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Live attendance data
          </p>
        </div>

        <div className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-black flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Week {currentWeek}
        </div>
      </div>

      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border shadow-sm p-6"
      >
        <div className="flex justify-between mb-4">
          <h2 className="font-black flex items-center gap-2">
            <FileSpreadsheet /> Weekly Report
          </h2>

          <button
            onClick={downloadWeeklyPDF}
            className="px-4 py-2 bg-black text-white rounded-xl text-xs font-bold"
          >
            Export PDF
          </button>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Name</th>
              {dayLabels.map((d) => (
                <th key={d}>{d}</th>
              ))}
              <th>Rate</th>
            </tr>
          </thead>

          <tbody>
            {weeklyReport.slice(0, 10).map((r) => (
              <tr key={r.id} className="text-center border-t">
                <td className="text-left font-bold">{r.name}</td>

                {r.days.map((d, i) => (
                  <td key={i}>{d}</td>
                ))}

                <td>{r.rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border shadow-sm p-6"
      >
        <div className="flex justify-between mb-4">
          <h2 className="font-black flex items-center gap-2">
            <BarChart3 /> Monthly Report
          </h2>

          <button
            onClick={downloadMonthlyPDF}
            className="px-4 py-2 bg-black text-white rounded-xl text-xs font-bold"
          >
            Export PDF
          </button>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Name</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Rate</th>
            </tr>
          </thead>

          <tbody>
            {monthlyReport.slice(0, 10).map((r) => (
              <tr key={r.id} className="text-center border-t">
                <td className="text-left font-bold">{r.name}</td>
                <td>{r.present}</td>
                <td>{r.absent}</td>
                <td>{r.rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}