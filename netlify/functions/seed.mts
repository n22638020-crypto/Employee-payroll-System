import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { employees, monthlyPayroll } from "../../db/schema.js";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  }

  try {
    const existing = await db.select().from(employees);
    if (existing.length > 0) {
      return Response.json({ message: "Database already contains employee data.", count: existing.length });
    }

    // Seed realistic sample employees
    const sampleEmployees = [
      { empId: 101, empName: "Aarav Sharma", department: "Engineering", basicSalary: "75000.00" },
      { empId: 102, empName: "Priya Nair", department: "Product Design", basicSalary: "68000.00" },
      { empId: 103, empName: "Vikram Malhotra", department: "Human Resources", basicSalary: "52000.00" },
      { empId: 104, empName: "Ananya Iyer", department: "Financial Operations", basicSalary: "82000.00" },
    ];

    for (const emp of sampleEmployees) {
      await db.insert(employees).values(emp).onConflictDoNothing();
    }

    // Seed initial payroll record
    const samplePayrolls = [
      {
        empId: 101,
        payrollMonth: "2026-11",
        salaryDays: 30,
        paidLeave: 2,
        unpaidLeave: 1,
        bonus: "5000.00",
        otherDeductions: "1200.00",
        leaveDeduction: "2500.00",
        netSalary: "76300.00",
      },
      {
        empId: 102,
        payrollMonth: "2026-11",
        salaryDays: 30,
        paidLeave: 1,
        unpaidLeave: 0,
        bonus: "3500.00",
        otherDeductions: "800.00",
        leaveDeduction: "0.00",
        netSalary: "70700.00",
      },
    ];

    for (const pay of samplePayrolls) {
      await db.insert(monthlyPayroll).values(pay).onConflictDoNothing();
    }

    return Response.json({
      success: true,
      message: "Sample employee and payroll data initialized successfully.",
    });
  } catch (err: any) {
    console.error("POST /api/seed error:", err);
    return Response.json({ error: err.message || "Failed to seed sample data." }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/seed",
};
