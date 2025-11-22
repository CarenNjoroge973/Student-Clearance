

// controllers/clearancePaymentController.js
const paypal = require("../helpers/paypal");
const Clearance = require("../models/clearance");
const Student = require("../models/studentsSchema")
const Payment = require("../models/payment")
const mongoose = require('mongoose')


const getNextPendingDepartment = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await resolveStudentIdentifier(studentId);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    const clearance = await Clearance.findOne({ studentId: student._id })
      .populate("departmentStatuses.departmentId", "name faculty");

    if (!clearance) return res.status(404).json({ success: false, message: "Clearance not found" });

    const nextIndex = clearance.departmentStatuses.findIndex((d) => d.status !== "approved");
    if (nextIndex === -1) {
      return res.status(200).json({ success: true, message: "All departments cleared", overallStatus: clearance.overallStatus });
    }

    const dept = clearance.departmentStatuses[nextIndex];
    return res.status(200).json({
      success: true,
      data: { index: nextIndex, dept, clearanceId: clearance._id, studentId: student._id }
    });
  } catch (err) {
    console.error("getNextPendingDepartment:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getAllPayments = async (req, res)=>{
  try{
    const payments = await Payment.find({})
    if(!payments){
      return res.status(404).json({
        success:false,
        message:"Data not found"
      })
    }
    res.status(200).json({
      success:true,
      data:payments
    })
  }catch(e){
    console.log(e)
    return res.status(500).json({
      success:false,
      message:"Error fetching all payments"
    })
  }
}
// 1. Create department payment
const createDepartmentPayment = async (req, res) => {
  try {
    const { studentId, departmentId } = req.body;

    // 1. Find clearance for student
    const clearance = await Clearance.findOne({ studentId });
    if (!clearance) {
      return res.status(404).json({ success: false, message: "Clearance not found" });
    }

    // 2. Populate department information to access name/faculty
    await clearance.populate("departmentStatuses.departmentId", "name faculty");

    // 3. Find the specific department
    const dept = clearance.departmentStatuses.find(
      (d) => d.departmentId._id.toString() === departmentId
    );
    if (!dept) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    console.log("Department check:", clearance.departmentStatuses.map(d => d.departmentId._id.toString()));

    // 4. Collect unpaid bills
    const unpaidBills = [];
    let totalAmount = 0;

    dept.bills.forEach((bill) => {
      if (!bill.isPaid) {
        const priceUSD = (bill.amount / 130).toFixed(2); // convert KSh → USD
        unpaidBills.push({
          name: bill.item || "Bill",
          sku: bill._id.toString(),
          price: priceUSD,
          currency: "USD",
          quantity: 1,
        });
        totalAmount += parseFloat(priceUSD);
      }
    });

    if (unpaidBills.length === 0) {
      return res.status(400).json({ success: false, message: "No unpaid bills in this department" });
    }

    // Round total to 2 decimals (string)
    totalAmount = totalAmount.toFixed(2);

    // 5. Prepare PayPal payment JSON
    const createPaymentJson = {
      intent: "sale",
      payer: { payment_method: "paypal" },
      redirect_urls: {
        return_url: "http://localhost:5173/clearance/success",
        cancel_url: "http://localhost:5173/clearance/cancel",
      },
      transactions: [
        {
          item_list: { items: unpaidBills },
          amount: {
            currency: "USD",
            total: totalAmount,
          },
          description: `Payment for ${dept.departmentId.faculty} (${dept.departmentId.name})`,
        },
      ],
    };

    console.log("PAYPAL REQUEST:", JSON.stringify(createPaymentJson, null, 2));

    // 6. Create PayPal payment
    paypal.payment.create(createPaymentJson, async (error, paymentInfo) => {
      if (error) {
        console.error("PayPal Error:", error.response || error);
        return res.status(500).json({ success: false, message: "Error creating PayPal payment" });
      }

      // 7. Save pending status and PayPal payment ID
      dept.paymentStatus = "pending";
      dept.paymentId = paymentInfo.id;
      await clearance.save();

      // 8. Send approval link to frontend
      const approvalURL = paymentInfo.links.find((link) => link.rel === "approval_url").href;
      res.status(201).json({
        success: true,
        approvalURL,
        departmentId,
        clearanceId: clearance._id,
      });
    });
  } catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};
const captureDepartmentPayment = async (req, res) => {
  try {
    const { paymentId, payerId, studentId, departmentId, email } = req.body;

    console.log("📥 Incoming payment capture:", {
      paymentId,
      payerId,
      studentId,
      departmentId,
      email,
    });

    // 1️⃣ Validate required data
    if (!paymentId || !payerId || !studentId || !departmentId || !email) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }
    const clearance = await Clearance.findOne({studentId}).populate(
      "departmentStatuses.departmentId",
      "name"
    );
    console.log("Looking for clearance with studentId:", studentId);
// const clearance = await Clearance.findOne({ studentId }).populate(...);
console.log("Found clearance:", clearance);


    if (!clearance) {
      return res.status(404).json({
        success: false,
        message: "Clearance not found",
      });
    }

    // 3️⃣ Get department inside the clearance
    const dept = clearance.departmentStatuses.find(
      (d) => d.departmentId && d.departmentId._id.toString() === departmentId
    );

    if (!dept) {
      return res.status(404).json({
        success: false,
        message: "Department not found in student clearance",
      });
    }

    const departmentName = dept.departmentId.name;

    // 4️⃣ Check for bills
    if (!dept.bills || dept.bills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No bills found for this department",
      });
    }

    // 5️⃣ Mark all unpaid bills as paid
    let totalPaid = 0;
    dept.bills.forEach((bill) => {
      if (!bill.isPaid) {
        bill.isPaid = true;
        totalPaid += bill.amount;
      }
    });

    // 6️⃣ Update department status to cleared
    dept.status = "cleared";

    // 7️⃣ Check if ALL departments are now "cleared"
    const allCleared = clearance.departmentStatuses.every(
      (d) => d.status === "cleared"
    );

    if (allCleared) {
      clearance.overallStatus = "completed";
    }

    await clearance.save();

    // 8️⃣ Save payment record
    const paymentRecord = new Payment({
      studentId,
      email,
      departmentId,
      departmentName,
      totalPaid,
      paymentId,
      payerId,
      status: "paid",
      date: new Date(),
    });

    await paymentRecord.save();

    console.log(`✅ Payment confirmed for ${departmentName}`);

    // ✅ Final response
    return res.status(200).json({
      success: true,
      message: `✅ Payment confirmed for ${departmentName}`,
      overallStatus: clearance.overallStatus,
      clearance,
      payment: paymentRecord,
    });
  } catch (err) {
    console.error("❌ Capture error:", err);
    return res.status(500).json({
      success: false,
      message: "Error occurred",
    });
  }
};



module.exports = {
  createDepartmentPayment, 
  captureDepartmentPayment, 
  getAllPayments,
  getNextPendingDepartment
};
