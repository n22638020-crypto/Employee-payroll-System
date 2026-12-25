import type { Config, Context } from "@netlify/functions";
import { eq, asc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { employees } from "../../db/schema.js";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const idParam = context.params?.id || url.searchParams.get("id");

  // GET: list all employees or retrieve a specific employee by ID
  if (req.method === "GET") {
    try {
      if (idParam) {
        const empId = parseInt(idParam, 10);
        if (isNaN(empId) || empId <= 0) {
          return Response.json({ error: "Employee ID must be a positive number." }, { status: 400 });
        }

        const rows = await db.select().from(employees).where(eq(employees.empId, empId));
        if (rows.length === 0) {
          return Response.json({ error: "Employee not found." }, { status: 404 });
        }

        return Response.json(rows[0]);
      }

      const all = await db.select().from(employees).orderBy(asc(employees.empId));
      return Response.json(all);
    } catch (err: any) {
      console.error("GET /api/employees error:", err);
      return Response.json({ error: err.message || "Failed to fetch employees." }, { status: 500 });
    }
  }

  // POST: save or update employee (upsert)
  if (req.method === "POST") {
    try {
      const body = await req.json();
      const empId = parseInt(String(body.empId ?? body.id ?? ""), 10);
      const empName = String(body.empName ?? body.name ?? "").trim();
      const department = String(body.department ?? "").trim();
      const basicRaw = String(body.basicSalary ?? body.basic ?? "").trim();

      if (isNaN(empId) || empId <= 0) {
        return Response.json({ error: "Employee ID must be positive." }, { status: 400 });
      }

      if (!empName || !department) {
        return Response.json({ error: "Enter employee name and department." }, { status: 400 });
      }

      const basicSalary = parseFloat(basicRaw);
      if (isNaN(basicSalary) || basicSalary < 0) {
        return Response.json({ error: "Basic salary cannot be negative." }, { status: 400 });
      }

      const formattedSalary = basicSalary.toFixed(2);

      const [saved] = await db
        .insert(employees)
        .values({
          empId,
          empName,
          department,
          basicSalary: formattedSalary,
        })
        .onConflictDoUpdate({
          target: employees.empId,
          set: {
            empName,
            department,
            basicSalary: formattedSalary,
          },
        })
        .returning();

      return Response.json({
        success: true,
        message: "Employee details saved successfully.",
        employee: saved,
      });
    } catch (err: any) {
      console.error("POST /api/employees error:", err);
      return Response.json({ error: err.message || "Failed to save employee." }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: ["/api/employees", "/api/employees/:id"],
};
