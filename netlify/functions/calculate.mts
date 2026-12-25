import type { Config } from "@netlify/functions";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  }

  try {
    const body = await req.json();
    const basic = parseFloat(String(body.basicSalary ?? body.basic ?? "0"));
    const days = parseInt(String(body.salaryDays ?? "30"), 10);
    const paidLeave = parseInt(String(body.paidLeave ?? "0"), 10);
    const unpaidLeave = parseInt(String(body.unpaidLeave ?? "0"), 10);
    const bonus = parseFloat(String(body.bonus ?? "0"));
    const other = parseFloat(String(body.otherDeductions ?? "0"));

    if (isNaN(basic) || basic < 0) {
      return Response.json({ error: "Basic salary cannot be negative." }, { status: 400 });
    }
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

    const dailyRate = Math.round((basic / days) * 100) / 100;
    const leaveDeduction = Math.round(((basic * unpaidLeave) / days) * 100) / 100;
    const netSalary = Math.round((basic + bonus - leaveDeduction - other) * 100) / 100;

    if (netSalary < 0) {
      return Response.json({ error: "Deductions cannot exceed earnings." }, { status: 400 });
    }

    return Response.json({
      dailyRate: dailyRate.toFixed(2),
      leaveDeduction: leaveDeduction.toFixed(2),
      netSalary: netSalary.toFixed(2),
    });
  } catch (err: any) {
    return Response.json({ error: err.message || "Failed to calculate salary." }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/calculate",
};
