import { pgTable, integer, varchar, decimal, primaryKey } from "drizzle-orm/pg-core";

export const employees = pgTable("employees", {
  empId: integer("emp_id").primaryKey(),
  empName: varchar("emp_name", { length: 100 }).notNull(),
  department: varchar("department", { length: 100 }).notNull(),
  basicSalary: decimal("basic_salary", { precision: 12, scale: 2 }).notNull(),
});

export const monthlyPayroll = pgTable(
  "monthly_payroll",
  {
    empId: integer("emp_id")
      .notNull()
      .references(() => employees.empId),
    payrollMonth: varchar("payroll_month", { length: 7 }).notNull(),
    salaryDays: integer("salary_days").notNull(),
    paidLeave: integer("paid_leave").notNull(),
    unpaidLeave: integer("unpaid_leave").notNull(),
    bonus: decimal("bonus", { precision: 12, scale: 2 }).notNull(),
    otherDeductions: decimal("other_deductions", { precision: 12, scale: 2 }).notNull(),
    leaveDeduction: decimal("leave_deduction", { precision: 12, scale: 2 }).notNull(),
    netSalary: decimal("net_salary", { precision: 12, scale: 2 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.empId, table.payrollMonth] }),
  ]
);
