// CompletionForm.jsx
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getStudentsById, startClearanceProgress } from "@/Store/student";
import { Button } from "@/components/ui/button";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const LOGO_URL = null; // optional logo path

function currency(amount) {
  if (amount == null) return "Ksh 0";
  return "Ksh " + Number(amount).toLocaleString();
}

function CompletionForm() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { student, departmentClearanceSet, isLoading } = useSelector(
    (state) => state.clearanceProcess
  );

  // Load student
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId.toString()));
    }
  }, [dispatch, user?.userId]);

  // Load clearance progress
  useEffect(() => {
    if (student?._id) {
      dispatch(startClearanceProgress(student._id.toString()));
    }
  }, [dispatch, student?._id]);

  // ✅ Compute each department once (no duplicates)
  const { rows, totals } = useMemo(() => {
    const r = [];
    let totalAmount = 0;

    const statuses = departmentClearanceSet?.departmentStatuses || [];

    statuses.forEach((dept) => {
      const deptName = dept?.departmentId?.name || "Unknown";
      const deptFaculty = dept?.departmentId?.faculty || "";
      const deptStatus = dept?.status || "";
      const remarks = dept?.remarks || "";

      // sum department bills
      const totalDeptAmount = (dept?.bills || []).reduce(
        (sum, bill) => sum + (Number(bill.amount) || 0),
        0
      );
      totalAmount += totalDeptAmount;

      r.push({
        department: deptName,
        faculty: deptFaculty,
        status: deptStatus,
        remarks,
        amount: totalDeptAmount,
      });
    });

    return {
      rows: r,
      totals: {
        totalAmount,
      },
    };
  }, [departmentClearanceSet]);

  // ✅ Generate PDF (one row per department)
  const generatePdfDoc = (openInNewTab = false) => {
    if (!departmentClearanceSet || !student) return;

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const top = 30;

    // Header
    if (LOGO_URL) {
      doc.addImage(LOGO_URL, "JPEG", 40, top, 50, 50);
      doc.setFontSize(14).setFont("helvetica", "bold");
      doc.text("University Name / Institution", 100, top + 20);
    } else {
      doc.setFontSize(18).setFont("helvetica", "bold");
      doc.text("CLEARANCE COMPLETION FORM", pageWidth / 2, top + 10, {
        align: "center",
      });
    }

    const leftX = 40;
    let y = top + 80;

    const clearanceId = departmentClearanceSet._id || "";
    const createdAt = departmentClearanceSet.createdAt
      ? new Date(departmentClearanceSet.createdAt).toLocaleString()
      : "";

    doc.setFontSize(11);
    doc.text(`Name: ${student?.name || student?.userName || "Student"}`, leftX, y);
    doc.text(`Reg No: ${student?.regNo || student?.regNumber || "-"}`, leftX + 300, y);
    y += 18;
    doc.text(`Email: ${student?.schoolEmail || "-"}`, leftX, y);
    doc.text(`Clearance ID: ${clearanceId}`, leftX + 300, y);
    y += 18;
    doc.text(`Date: ${createdAt}`, leftX, y);
    y += 25;

    // Table
    const tableBody = rows.map((r) => [
      r.department,
      r.faculty,
      r.department === "Finance" ? "Overpaid Fee" : "Completed",
      currency(r.amount),
    ]);


    autoTable(doc, {
      startY: y,
      head: [["Department", "Faculty", "Status", "Amount"]],
      body: tableBody,
      styles: { fontSize: 9, cellPadding: 6 },
      headStyles: { fillColor: [41, 98, 255], halign: "center" },
      theme: "striped",
    });

    const finalY = doc.previousAutoTable?.finalY + 30 || y + 100;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Overall Status:", leftX, finalY);
    doc.setFont("helvetica", "normal");
    doc.text("CLEARED", leftX + 110, finalY);

    // Approval
    const approvalY = finalY + 40;
    doc.setFont("helvetica", "bold");
    doc.text("Approval", leftX, approvalY);
    doc.setFont("helvetica", "normal");
    doc.text("Registrar / Dean:", leftX, approvalY + 18);
    doc.line(leftX + 110, approvalY + 15, leftX + 320, approvalY + 15);
    doc.text("Date:", leftX + 330, approvalY + 18);
    doc.line(leftX + 360, approvalY + 15, leftX + 460, approvalY + 15);

    const footerY = doc.internal.pageSize.getHeight() - 40;
    doc.setFontSize(8);
    doc.text(
      "This document is system generated. Verify with the registry for official confirmation.",
      pageWidth / 2,
      footerY,
      { align: "center" }
    );

    if (openInNewTab) {
      const blobUrl = doc.output("bloburl");
      window.open(blobUrl, "_blank");
    } else {
      doc.save(`clearance_form_${student?.regNo || "student"}.pdf`);
    }
  };

  // UI rendering
  if (isLoading) return <p className="p-4">Loading...</p>;
  if (!departmentClearanceSet) return <p className="p-4">No clearance data found.</p>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Clearance Completion Form</h1>
          <p className="text-sm text-gray-600">Preview & download your clearance form</p>
        </div>
        <div className="space-x-2">
          <Button onClick={() => generatePdfDoc(true)}>View PDF</Button>
          <Button onClick={() => generatePdfDoc(false)}>Download PDF</Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold">CLEARANCE COMPLETION FORM</h2>
            <p className="text-sm text-gray-500">
              Clearance ID: {departmentClearanceSet._id}
            </p>
          </div>
          <div className="text-right">
            {LOGO_URL ? (
              <img src={LOGO_URL} alt="logo" className="w-20 h-20 object-contain" />
            ) : (
              <div className="text-right">
                <p className="font-bold">My University</p>
                <p className="text-sm text-gray-500">www.university.example</p>
              </div>
            )}
          </div>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm">
              <span className="font-semibold">Name:</span>{" "}
              {student?.name || student?.userName || "Student"}
            </p>
            <p className="text-sm">
              <span className="font-semibold">Email:</span> {student?.schoolEmail || "-"}
            </p>
          </div>
          <div>
            <p className="text-sm">
              <span className="font-semibold">Reg No:</span>{" "}
              {student?.regNo || student?.regNumber || "-"}
            </p>
            <p className="text-sm">
              <span className="font-semibold">Date:</span>{" "}
              {departmentClearanceSet.createdAt
                ? new Date(departmentClearanceSet.createdAt).toLocaleDateString()
                : "-"}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Department</th>
                <th className="py-2">Faculty</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Amount (Ksh)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={idx} className="border-b">
                  <td className="py-2">{r.department}</td>
                  <td className="py-2">{r.faculty}</td>
                 <td className="py-2">
                  { (r.department === "Finance")
                      ? "Overpaid Fee"
                      : "Completed"
                  }
                </td>
                  <td className="py-2 text-right">{currency(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="flex justify-end mt-6">
          <div className="w-1/3">
            <div className="flex justify-between mt-3">
              <span className="font-semibold">Overall Status:</span>
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Cleared</span>
            </div>
          </div>
        </div>

        {/* Approval */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div>
            <p className="font-semibold">Registrar / Dean</p>
            <div className="mt-6 border-t pt-6">Signature</div>
          </div>
          <div>
            <p className="font-semibold">Date</p>
            <div className="mt-6 border-t pt-6">{new Date().toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompletionForm;
