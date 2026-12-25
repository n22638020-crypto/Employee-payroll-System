import type { Config, Context } from "@netlify/functions";
import { eq, desc, asc, and } from "drizzle-orm";
import { db } from "../../db/index.js";
import { employees, monthlyPayroll } from "../../db/schema.js";

function parseMonth(monthStr: string): string {
  const trimmed = monthStr.trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(trimmed)) {
    throw new Error("Enter month as YYYY-MM, for example 2026-10.");
  }
  return trimmed;
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const empIdParam = context.params?.empId || url.searchParams.get("empId");
  const monthParam = context.params?.month || url.searchParams.get("month");

  // GET: View payroll history or single payslip record
  if (req.method === "GET") {
    try {
      if (empIdParam && monthParam) {
        const empId = parseInt(empIdParam, 10);
        const month = parseMonth(monthParam);

        const rows = await db
          .select({
            empId: employees.empId,
            empName: employees.empName,
            department: employees.department,
            basicSalary: employees.basicSalary,
            payrollMonth: monthlyPayroll.payrollMonth,
            salaryDays: monthlyPayroll.salaryDays,
            paidLeave: monthlyPayroll.paidLeave,
            unpaidLeave: monthlyPayroll.unpaidLeave,
            bonus: monthlyPayroll.bonus,
            otherDeductions: monthlyPayroll.otherDeductions,
            leaveDeduction: monthlyPayroll.leaveDeduction,
            netSalary: monthlyPayroll.netSalary,
          })
          .from(monthlyPayroll)
          .innerJoin(employees, eq(monthlyPayroll.empId, employees.empId))
          .where(and(eq(monthlyPayroll.empId, empId), eq(monthlyPayroll.payrollMonth, month)));

        if (rows.length === 0) {
          return Response.json(
            { error: "No payroll found for this employee and month." },
            { status: 404 }
          );
        }

        return Response.json(rows[0]);
      }

      // View full history
      const history = await db
        .select({
          empId: employees.empId,
          empName: employees.empName,
          department: employees.department,
          basicSalary: employees.basicSalary,
          payrollMonth: monthlyPayroll.payrollMonth,
          salaryDays: monthlyPayroll.salaryDays,
          paidLeave: monthlyPayroll.paidLeave,
          unpaidLeave: monthlyPayroll.unpaidLeave,
          bonus: monthlyPayroll.bonus,
          otherDeductions: monthlyPayroll.otherDeductions,
          leaveDeduction: monthlyPayroll.leaveDeduction,
          netSalary: monthlyPayroll.netSalary,
        })
        .from(monthlyPayroll)
        .innerJoin(employees, eq(monthlyPayroll.empId, employees.empId))
        .orderBy(desc(monthlyPayroll.payrollMonth), asc(employees.empId));

      return Response.json(history);
    } catch (err: any) {
      console.error("GET /api/payroll error:", err);
      return Response.json({ error: err.message || "Failed to fetch payroll history." }, { status: 500 });
    }
  }

  // POST: Calculate and Save monthly payroll record
  if (req.method === "POST") {
    try {
      const body = await req.json();
      const empId = parseInt(String(body.empId ?? body.id ?? ""), 10);
      if (isNaN(empId) || empId <= 0) {
        return Response.json({ error: "Employee ID must be positive." }, { status: 400 });
      }

      const month = parseMonth(String(body.payrollMonth ?? body.month ?? ""));

      // Verify the employee exists
      const [existingEmp] = await db
        .select()
        .from(employees)
        .where(eq(employees.empId, empId));

      if (!existingEmp) {
        return Response.json({ error: "Save the employee details first." }, { status: 400 });
      }

      const basic = parseFloat(existingEmp.basicSalary);
      const days = parseInt(String(body.salaryDays ?? "30"), 10);
      const paidLeave = parseInt(String(body.paidLeave ?? "0"), 10);
      const unpaidLeave = parseInt(String(body.unpaidLeave ?? "0"), 10);
      const bonus = parseFloat(String(body.bonus ?? "0"));
      const other = parseFloat(String(body.otherDeductions ?? "0"));

      if (isNaN(days) || days <= 0 || days > 366) {
        return Response.json({ error: "Salary days must be between 1 and 366." }, { status: 400 });
      }
      if (isNaN(paidLeave) || paidLeave < 0) {
        return Response.json({ error: "Paid leave cannot be negative." }, { status: 400 });
      }
      if (isNaN(unpaidLeave) || unpaidLeave < 0) {
        return Response.json({ error: "Unpaid leave cannot be negative." }, { status: 400 });
      }
      if (paidLeave + unpaidLeave > days) {
        return Response.json({ error: "Total leave cannot exceed salary days." }, { status: 400 });
      }
      if (isNaN(bonus) || bonus < 0) {
        return Response.json({ error: "Bonus cannot be negative." }, { status: 400 });
      }
      if (isNaN(other) || other < 0) {
        return Response.json({ error: "Other deductions cannot be negative." }, { status: 400 });
      }

      // Calculations exactly matching EmployeePayroll.java
      const dailyRate = Math.round((basic / days) * 100) / 100;
      const leaveDeduction = Math.round(((basic * unpaidLeave) / days) * 100) / 100;
      const net = Math.round((basic + bonus - leaveDeduction - other) * 100) / 100;

      if (net < 0) {
        return Response.json({ error: "Deductions cannot exceed earnings." }, { status: 400 });
      }

      const [saved] = await db
        .insert(monthlyPayroll)
        .values({
          empId,
          payrollMonth: month,
          salaryDays: days,
          paidLeave,
          unpaidLeave,
          bonus: bonus.toFixed(2),
          otherDeductions: other.toFixed(2),
          leaveDeduction: leaveDeduction.toFixed(2),
          netSalary: net.toFixed(2),
        })
        .onConflictDoUpdate({
          target: [monthlyPayroll.empId, monthlyPayroll.payrollMonth],
          set: {
            salaryDays: days,
            paidLeave,
            unpaidLeave,
            bonus: bonus.toFixed(2),
            otherDeductions: other.toFixed(2),
            leaveDeduction: leaveDeduction.toFixed(2),
            netSalary: net.toFixed(2),
          },
        })
        .returning();

      return Response.json({
        success: true,
        message: `Monthly payroll saved: Rs. ${net.toFixed(2)}`,
        payroll: saved,
        summary: {
          dailyRate: dailyRate.toFixed(2),
          leaveDeduction: leaveDeduction.toFixed(2),
          netSalary: net.toFixed(2),
        },
      });
    } catch (err: any) {
      console.error("POST /api/payroll error:", err);
      return Response.json({ error: err.message || "Failed to save payroll." }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: ["/api/payroll", "/api/payroll/:empId/:month"],
};
