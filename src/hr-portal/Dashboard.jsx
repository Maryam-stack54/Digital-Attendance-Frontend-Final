"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  X,
  TrendingUp,
  ArrowUpRight,
  MoreHorizontal
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

import StatCard from "../components/StatCard";
import axios from "axios";

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [recentClockIns, setRecentClockIns] = useState([]);
  const [attendanceRate, setAttendanceRate] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);

  const baseURL = "http://localhost:5000";

  //  FETCH DATA 
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [staffRes, dailyRes, weeklyRes, rateRes, recentRes] =
          await Promise.all([
            axios.get(`${baseURL}/allStaffs`),
            axios.get(`${baseURL}/dailyReports`),
            axios.get(`${baseURL}/weeklyAttendance`),
            axios.get(`${baseURL}/attendanceRate`),
            axios.get(`${baseURL}/recentClockIns`)
          ]);

        setEmployees(staffRes.data.staff || []);
        setAttendanceRecords(dailyRes.data.attendance || []);

        // ================= FIX 1: FORCE FULL WEEK =================
        const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

        setWeeklyData(
          daysOrder.map((day) => ({
            day,
            present: weeklyRes.data.data?.[day] ?? 0 // ensures missing days = 0
          }))
        );

        setAttendanceRate(rateRes.data.attendanceRate || 0);

        // RECENT ACTIVITY
        setRecentClockIns(
          (recentRes.data.data || []).map((item, index) => {
            const date = item.timeIn ? new Date(item.timeIn) : null;
            const valid = date && !isNaN(date.getTime());

            const hour = valid
              ? new Date(
                  date.toLocaleString("en-US", {
                    timeZone: "Africa/Lagos"
                  })
                ).getHours()
              : null;

            let status = "—";
            if (hour !== null) {
              status = hour >= 9 ? "Late" : "Early";
            }

            const formattedTime = valid
              ? date.toLocaleTimeString("en-NG", {
                  timeZone: "Africa/Lagos",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true
                })
              : "--:--";

            return {
              employeeId: item.employeeId || item.record || index,
              employeeName: item.employeeName || item.name || "Unknown",
              timeIn: formattedTime,
              status
            };
          })
        );
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  // TODAY 
  const todayRecords = useMemo(() => {
    if (!Array.isArray(attendanceRecords)) return [];

    return attendanceRecords.map((r) => {
      const date = new Date(r.timeIn);
      const valid = !isNaN(date.getTime());

      const hour = valid
        ? new Date(
            date.toLocaleString("en-US", { timeZone: "Africa/Lagos" })
          ).getHours()
        : null;

      return {
        employeeId: r.staff?.staffId,
        employeeName: `${r.staff?.firstName || ""} ${r.staff?.lastName || ""}`,
        status: hour !== null ? (hour >= 9 ? "Late" : "Early") : "Absent"
      };
    });
  }, [attendanceRecords]);

  const presentToday = todayRecords.filter((r) => r.status !== "Absent").length;
  const absentToday = Math.max(employees.length - presentToday, 0);
  const lateToday = todayRecords.filter((r) => r.status === "Late").length;

  // SEARCH
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();

    return employees.filter((e) =>
      `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
      e.staffId?.includes(q)
    );
  }, [searchQuery, employees]);

  const handleSearch = () => {
    if (searchQuery.trim()) setShowModal(true);
  };

  return (
    <div className="space-y-8 pb-10">

      {/* SEARCH */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search employee by name or ID..."
            className="pl-12 pr-4 py-3 w-full rounded-2xl bg-slate-50 text-sm outline-none"
          />
        </div>

        <button
          onClick={handleSearch}
          className="w-full md:w-auto px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold"
        >
          Search
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={employees.length} icon={Users} />
        <StatCard title="Present Today" value={presentToday} icon={UserCheck} />
        <StatCard title="Absent Today" value={absentToday} icon={UserX} />
        <StatCard title="Late Clock-ins" value={lateToday} icon={Clock} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* RECENT ACTIVITY */}
        <motion.div className="lg:col-span-2 bg-white rounded-[2.5rem] border overflow-hidden">

          <div className="p-8 border-b flex justify-between">
            <h2 className="text-xl font-black">Recent Activity</h2>
            <MoreHorizontal className="w-5 h-5 text-slate-400" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">

              <thead>
                <tr className="text-xs uppercase text-slate-500">
                  <th className="px-8 py-4 text-left">ID</th>
                  <th className="px-8 py-4 text-left">Name</th>
                  <th className="px-8 py-4 text-left">Time</th>
                  <th className="px-8 py-4 text-left">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentClockIns.map((r, i) => (
                  <tr key={`${r.employeeId}-${i}`}>
                    <td className="px-8 py-5">{r.employeeId}</td>
                    <td className="px-8 py-5">{r.employeeName}</td>
                    <td className="px-8 py-5 font-mono">{r.timeIn}</td>

                    
                    <td className="px-8 py-5">
                      <span
                        className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                          r.status === "Late"
                            ? "bg-amber-100 text-amber-700"
                            : r.status === "Early"
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </motion.div>

        {/* ATTENDANCE CHART */}
        <div className="space-y-8">

          <motion.div className="bg-[#1e4296] rounded-[2.5rem] p-8">

            <div className="flex justify-between mb-8">
              <h2 className="text-sm font-black text-white uppercase">Attendance</h2>
              <TrendingUp className="w-4 h-4 text-blue-300" />
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#fff", fontSize: 10 }}
                    interval={0}   // 🔥 FIX: forces ALL days to show
                  />
                  <Tooltip />
                  <Bar dataKey="present">
                    {weeklyData.map((_, i) => (
                      <Cell key={i} fill="#ffffff" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

          </motion.div>

          {/* RATE CARD */}
          <div className="bg-white rounded-[2.5rem] border p-8 text-center">
            <p className="text-xs font-bold">Daily Rate</p>
            <p className="text-6xl font-black">{attendanceRate}%</p>
          </div>

        </div>

      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <>
            <div
              className="fixed inset-0 bg-black/40 z-50"
              onClick={() => setShowModal(false)}
            />

            <motion.div className="fixed inset-10 bg-white z-[60] rounded-[3rem]">
              <div className="p-6 border-b flex justify-between">
                <h2 className="font-black">
                  Results ({searchResults.length})
                </h2>
                <X onClick={() => setShowModal(false)} />
              </div>

              <div className="p-6 space-y-3">
                {searchResults.map((emp) => (
                  <div key={emp.staffId} className="p-4 border rounded-2xl">
                    {emp.firstName} {emp.lastName}
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}