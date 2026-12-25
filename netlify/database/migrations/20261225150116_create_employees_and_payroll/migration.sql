CREATE TABLE "employees" (
	"emp_id" integer PRIMARY KEY,
	"emp_name" varchar(100) NOT NULL,
	"department" varchar(100) NOT NULL,
	"basic_salary" numeric(12,2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "monthly_payroll" (
	"emp_id" integer,
	"payroll_month" varchar(7),
	"salary_days" integer NOT NULL,
	"paid_leave" integer NOT NULL,
	"unpaid_leave" integer NOT NULL,
	"bonus" numeric(12,2) NOT NULL,
	"other_deductions" numeric(12,2) NOT NULL,
	"leave_deduction" numeric(12,2) NOT NULL,
	"net_salary" numeric(12,2) NOT NULL,
	CONSTRAINT "monthly_payroll_pkey" PRIMARY KEY("emp_id","payroll_month")
);
--> statement-breakpoint
ALTER TABLE "monthly_payroll" ADD CONSTRAINT "monthly_payroll_emp_id_employees_emp_id_fkey" FOREIGN KEY ("emp_id") REFERENCES "employees"("emp_id");