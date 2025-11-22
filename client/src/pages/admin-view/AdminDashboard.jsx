// AdminDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllPayments } from "@/Store/payment";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function formatCurrency(n = 0) {
  return "Ksh " + Number(n).toLocaleString();
}

function simpleDate(d) {
  try {
    const dt = new Date(d);
    // format like 14 Oct
    return dt.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
  } catch {
    return d;
  }
}

const COLORS = [
  "#4f46e5",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06d6a0",
];

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { payments = [] } = useSelector((state) => state.payment || {});
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState("date"); // date or totalPaid or departmentName
  const [sortDir, setSortDir] = useState("desc"); // asc | desc
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  useEffect(() => {
    dispatch(getAllPayments());
  }, [dispatch]);

  // computed summary stats
  const stats = useMemo(() => {
    const totalPayments = payments.length;
    const totalRevenue = payments.reduce((s, p) => s + (Number(p.totalPaid) || 0), 0);
    const uniqueStudents = new Set(payments.map((p) => p.studentId)).size;
    const uniqueDepartments = new Set(payments.map((p) => p.departmentId)).size;

    return {
      totalPayments,
      totalRevenue,
      uniqueStudents,
      uniqueDepartments,
    };
  }, [payments]);

  // revenue over time (group by day)
  const revenueOverTime = useMemo(() => {
    const map = new Map();
    payments.forEach((p) => {
      const day = new Date(p.date).toISOString().slice(0, 10); // YYYY-MM-DD
      const amt = Number(p.totalPaid || 0);
      map.set(day, (map.get(day) || 0) + amt);
    });
    // sort by date asc
    const arr = Array.from(map.entries())
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([day, amt]) => ({ date: day, label: simpleDate(day), revenue: amt }));
    return arr;
  }, [payments]);

  // payments by department (group)
  const byDepartment = useMemo(() => {
    const map = new Map();
    payments.forEach((p) => {
      const dept = p.departmentName || p.departmentId || "Unknown";
      const amt = Number(p.totalPaid || 0);
      map.set(dept, (map.get(dept) || 0) + amt);
    });
    const arr = Array.from(map.entries()).map(([name, value]) => ({ name, value }));
    // sort descending
    arr.sort((a, b) => b.value - a.value);
    return arr;
  }, [payments]);

  // pie data uses same byDepartment
  const pieData = byDepartment.map((d, i) => ({ name: d.name, value: d.value, color: COLORS[i % COLORS.length] }));

  // filtered & sorted table data
  const tableData = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = payments.filter((p) => {
      if (!q) return true;
      const email = (p.email || "").toLowerCase();
      const dept = (p.departmentName || "").toLowerCase();
      const pid = (p.paymentId || "").toLowerCase();
      return email.includes(q) || dept.includes(q) || pid.includes(q);
    });

    filtered.sort((a, b) => {
      let A = a[sortField];
      let B = b[sortField];
      // normalize date and numbers
      if (sortField === "date") {
        A = new Date(a.date);
        B = new Date(b.date);
      } else if (sortField === "totalPaid") {
        A = Number(a.totalPaid || 0);
        B = Number(b.totalPaid || 0);
      } else if (sortField === "departmentName") {
        A = (a.departmentName || "").toLowerCase();
        B = (b.departmentName || "").toLowerCase();
      }
      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [payments, query, sortField, sortDir]);

  // pagination slice
  const totalPages = Math.max(1, Math.ceil(tableData.length / PAGE_SIZE));
  const currentPageData = tableData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // helper to change sorting
  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard — Payments</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{formatCurrency(stats.totalRevenue)}</div>
            <div className="text-sm text-gray-500 mt-1">{stats.totalPayments} payments</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.totalPayments}</div>
            <div className="text-sm text-gray-500 mt-1">{stats.uniqueStudents} unique students</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Departments Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.uniqueDepartments}</div>
            <div className="text-sm text-gray-500 mt-1">Departments with payments</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Payment</CardTitle>
          </CardHeader>
          <CardContent>
            {payments && payments.length > 0 ? (
              <>
                <div className="text-sm font-medium">{payments[0].email}</div>
                <div className="text-sm text-gray-500">{formatCurrency(payments[0].totalPaid)}</div>
                <div className="text-xs text-gray-400 mt-1">{new Date(payments[0].date).toLocaleString()}</div>
              </>
            ) : (
              <div className="text-sm text-gray-500">No payments yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {revenueOverTime.length === 0 ? (
              <div className="text-gray-500">No data</div>
            ) : (
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={revenueOverTime}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payments by Department</CardTitle>
          </CardHeader>
          <CardContent>
            {byDepartment.length === 0 ? (
              <div className="text-gray-500">No data</div>
            ) : (
              <div className="space-y-4">
                <div style={{ width: "100%", height: 160 }}>
                  <ResponsiveContainer>
                    <BarChart data={byDepartment}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Bar dataKey="value" fill="#06b6d4" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ width: "100%", height: 130 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={50}
                        innerRadius={20}
                        label={(entry) => entry.name}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Table & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <CardTitle>All Payments</CardTitle>

            <div className="flex items-center gap-3">
              <div className="flex items-center border rounded-md px-2">
                <Search className="w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by email, dept, paymentId"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  className="border-0"
                />
              </div>

              <Button onClick={() => {
                // simple CSV export
                const rows = payments.map(p => ({
                  email: p.email,
                  department: p.departmentName,
                  amount: p.totalPaid,
                  date: p.date,
                  paymentId: p.paymentId,
                  status: p.status
                }));
                const csv = [
                  Object.keys(rows[0] || {}).join(","),
                  ...rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(","))
                ].join("\n");
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `payments_${new Date().toISOString().slice(0,10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 cursor-pointer" onClick={() => toggleSort("date")}>Date {sortField === "date" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="py-2 cursor-pointer" onClick={() => toggleSort("departmentName")}>Department {sortField === "departmentName" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="py-2">Email</th>
                  <th className="py-2 cursor-pointer" onClick={() => toggleSort("totalPaid")}>Amount {sortField === "totalPaid" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="py-2">Payment ID</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentPageData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-gray-500">No payments found</td>
                  </tr>
                ) : (
                  currentPageData.map((p) => (
                    <tr key={p._id} className="border-b hover:bg-gray-50">
                      <td className="py-3">{new Date(p.date).toLocaleString()}</td>
                      <td className="py-3">{p.departmentName}</td>
                      <td className="py-3">{p.email}</td>
                      <td className="py-3 font-medium">{formatCurrency(p.totalPaid)}</td>
                      <td className="py-3">{p.paymentId}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-sm ${p.status === "paid" ? "bg-green-100 text-green-800" : p.status === "pending" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">Showing {(page - 1) * PAGE_SIZE + 1} - {Math.min(page * PAGE_SIZE, tableData.length)} of {tableData.length}</div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={page === 1}>Previous</Button>
              <div className="px-3 py-2 border rounded">{page} / {totalPages}</div>
              <Button onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={page === totalPages}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
