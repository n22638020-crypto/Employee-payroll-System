// Employee Payroll Management System Client Script

// Element References
const empIdInput = document.getElementById('empId');
const empNameInput = document.getElementById('empName');
const departmentInput = document.getElementById('department');
const basicSalaryInput = document.getElementById('basicSalary');

const payrollMonthInput = document.getElementById('payrollMonth');
const salaryDaysInput = document.getElementById('salaryDays');
const paidLeaveInput = document.getElementById('paidLeave');
const unpaidLeaveInput = document.getElementById('unpaidLeave');
const bonusInput = document.getElementById('bonus');
const otherDeductionInput = document.getElementById('otherDeduction');

const dailyRateLabel = document.getElementById('dailyRateLabel');
const leaveDeductionLabel = document.getElementById('leaveDeductionLabel');
const netSalaryLabel = document.getElementById('netSalaryLabel');

const tableBody = document.getElementById('tableBody');
const recordCountBadge = document.getElementById('recordCount');
const tableFilterInput = document.getElementById('tableFilter');

const payslipDoc = document.getElementById('payslipDoc');
const payslipPlaceholder = document.getElementById('payslipPlaceholder');

// Buttons
const btnSaveEmployee = document.getElementById('btnSaveEmployee');
const btnLookupEmp = document.getElementById('btnLookupEmp');
const btnCalculate = document.getElementById('btnCalculate');
const btnSavePayroll = document.getElementById('btnSavePayroll');
const btnViewHistory = document.getElementById('btnViewHistory');
const btnGeneratePayslip = document.getElementById('btnGeneratePayslip');
const btnPrintPayslip = document.getElementById('btnPrintPayslip');
const btnQuickPrint = document.getElementById('btnQuickPrint');
const btnClear = document.getElementById('btnClear');
const btnSeedDemo = document.getElementById('btnSeedDemo');

// State
let allRecords = [];
let isPayslipGenerated = false;

// Notification Toast Utility
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Current Year-Month in YYYY-MM format
function getCurrentMonthString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Format numbers into Indian Rupee / standard currency representation
function formatCurrency(val) {
  const num = parseFloat(val) || 0;
  return 'Rs. ' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Initialize Default Values
function initDefaults() {
  payrollMonthInput.value = getCurrentMonthString();
  salaryDaysInput.value = '30';
  paidLeaveInput.value = '0';
  unpaidLeaveInput.value = '0';
  bonusInput.value = '0';
  otherDeductionInput.value = '0';
  resetSummaryLabels();
}

function resetSummaryLabels() {
  dailyRateLabel.textContent = 'Rs. 0.00';
  leaveDeductionLabel.textContent = 'Rs. 0.00';
  netSalaryLabel.textContent = 'Rs. 0.00';
}

// Look up existing employee by ID
async function lookupEmployee(idToFind) {
  const empId = idToFind || empIdInput.value.trim();
  if (!empId) {
    showToast('Enter an Employee ID to search.', 'info');
    return null;
  }

  try {
    const res = await fetch(`/api/employees/${encodeURIComponent(empId)}`);
    if (!res.ok) {
      if (res.status === 404) {
        showToast(`Employee ID #${empId} not found in database.`, 'info');
        return null;
      }
      const err = await res.json();
      throw new Error(err.error || 'Failed to lookup employee');
    }

    const emp = await res.json();
    empIdInput.value = emp.empId;
    empNameInput.value = emp.empName;
    departmentInput.value = emp.department;
    basicSalaryInput.value = parseFloat(emp.basicSalary).toFixed(2);
    showToast(`Loaded details for ${emp.empName}`, 'success', 2500);
    return emp;
  } catch (err) {
    showToast(err.message, 'error');
    return null;
  }
}

// Save Employee (Upsert)
async function saveEmployee() {
  const empId = parseInt(empIdInput.value.trim(), 10);
  const empName = empNameInput.value.trim();
  const department = departmentInput.value.trim();
  const basicSalary = parseFloat(basicSalaryInput.value.trim());

  if (isNaN(empId) || empId <= 0) {
    showToast('Employee ID must be a positive number.', 'error');
    empIdInput.focus();
    return;
  }

  if (!empName || !department) {
    showToast('Enter employee name and department.', 'error');
    if (!empName) empNameInput.focus();
    else departmentInput.focus();
    return;
  }

  if (isNaN(basicSalary) || basicSalary < 0) {
    showToast('Basic salary cannot be negative.', 'error');
    basicSalaryInput.focus();
    return;
  }

  btnSaveEmployee.disabled = true;
  btnSaveEmployee.textContent = 'Saving...';

  try {
    const res = await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ empId, empName, department, basicSalary }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save employee.');
    }

    showToast(data.message || 'Employee details saved successfully.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btnSaveEmployee.disabled = false;
    btnSaveEmployee.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
      Save Employee
    `;
  }
}

// Calculate Salary
async function calculateSalary(showNotification = true) {
  const basic = parseFloat(basicSalaryInput.value.trim());
  const days = parseInt(salaryDaysInput.value.trim(), 10);
  const paidLeave = parseInt(paidLeaveInput.value.trim() || '0', 10);
  const unpaidLeave = parseInt(unpaidLeaveInput.value.trim() || '0', 10);
  const bonus = parseFloat(bonusInput.value.trim() || '0');
  const other = parseFloat(otherDeductionInput.value.trim() || '0');

  if (isNaN(basic) || basic < 0) {
    if (showNotification) showToast('Enter a valid non-negative basic salary.', 'error');
    return null;
  }
  if (isNaN(days) || days <= 0 || days > 366) {
    if (showNotification) showToast('Salary days must be between 1 and 366.', 'error');
    return null;
  }
  if (isNaN(paidLeave) || paidLeave < 0) {
    if (showNotification) showToast('Paid leave cannot be negative.', 'error');
    return null;
  }
  if (isNaN(unpaidLeave) || unpaidLeave < 0) {
    if (showNotification) showToast('Unpaid leave cannot be negative.', 'error');
    return null;
  }
  if (paidLeave + unpaidLeave > days) {
    if (showNotification) showToast('Total leave cannot exceed salary days.', 'error');
    return null;
  }
  if (isNaN(bonus) || bonus < 0) {
    if (showNotification) showToast('Bonus cannot be negative.', 'error');
    return null;
  }
  if (isNaN(other) || other < 0) {
    if (showNotification) showToast('Other deductions cannot be negative.', 'error');
    return null;
  }

  // Client calculation (exact Java logic)
  const dailyRate = Math.round((basic / days) * 100) / 100;
  const leaveDeduction = Math.round(((basic * unpaidLeave) / days) * 100) / 100;
  const net = Math.round((basic + bonus - leaveDeduction - other) * 100) / 100;

  if (net < 0) {
    if (showNotification) showToast('Deductions cannot exceed earnings.', 'error');
    return null;
  }

  dailyRateLabel.textContent = formatCurrency(dailyRate);
  leaveDeductionLabel.textContent = formatCurrency(leaveDeduction);
  netSalaryLabel.textContent = formatCurrency(net);

  if (showNotification) {
    showToast(`Salary calculated: Net Rs. ${net.toFixed(2)}`, 'info', 2000);
  }

  return { dailyRate, leaveDeduction, net, basic, days, paidLeave, unpaidLeave, bonus, other };
}

// Save Monthly Payroll
async function saveMonthlyPayroll() {
  const empId = parseInt(empIdInput.value.trim(), 10);
  if (isNaN(empId) || empId <= 0) {
    showToast('Employee ID must be positive.', 'error');
    empIdInput.focus();
    return;
  }

  const month = payrollMonthInput.value.trim();
  if (!month) {
    showToast('Select a payroll month (YYYY-MM).', 'error');
    payrollMonthInput.focus();
    return;
  }

  const calc = await calculateSalary(false);
  if (!calc) return;

  btnSavePayroll.disabled = true;
  btnSavePayroll.textContent = 'Saving...';

  try {
    const res = await fetch('/api/payroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        empId,
        payrollMonth: month,
        salaryDays: calc.days,
        paidLeave: calc.paidLeave,
        unpaidLeave: calc.unpaidLeave,
        bonus: calc.bonus,
        otherDeductions: calc.other,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save payroll record.');
    }

    showToast(data.message || `Monthly payroll saved: Rs. ${calc.net.toFixed(2)}`, 'success');
    await viewPayrollHistory();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btnSavePayroll.disabled = false;
    btnSavePayroll.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      Save Monthly Payroll
    `;
  }
}

// View Payroll History
async function viewPayrollHistory() {
  try {
    const res = await fetch('/api/payroll');
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to load records');
    }

    allRecords = await res.json();
    renderTable(allRecords);
  } catch (err) {
    console.error('Error fetching payroll history:', err);
    showToast('Failed to load payroll history: ' + err.message, 'error');
  }
}

// Render Table Rows
function renderTable(records) {
  tableBody.innerHTML = '';
  recordCountBadge.textContent = `${records.length} record${records.length === 1 ? '' : 's'}`;

  if (records.length === 0) {
    tableBody.innerHTML = `
      <tr class="empty-state-row">
        <td colspan="9">
          <div class="table-empty-state">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <p>No payroll records found. Click <strong>Load Demo Data</strong> or save your first employee and payroll.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  records.forEach((row) => {
    const tr = document.createElement('tr');
    tr.dataset.empId = row.empId;
    tr.dataset.month = row.payrollMonth;

    tr.innerHTML = `
      <td class="font-mono"><strong>#${row.empId}</strong></td>
      <td>${escapeHtml(row.empName)}</td>
      <td>${escapeHtml(row.department)}</td>
      <td class="font-mono">${formatCurrency(row.basicSalary)}</td>
      <td class="font-mono">${row.payrollMonth}</td>
      <td class="font-mono">${row.paidLeave}</td>
      <td class="font-mono">${row.unpaidLeave}</td>
      <td class="font-mono text-warning">${formatCurrency(row.leaveDeduction)}</td>
      <td class="font-mono text-success"><strong>${formatCurrency(row.netSalary)}</strong></td>
    `;

    // Row selection matching Java Swing table listener
    tr.addEventListener('click', () => {
      document.querySelectorAll('.data-table tbody tr').forEach((r) => r.classList.remove('selected-row'));
      tr.classList.add('selected-row');

      empIdInput.value = row.empId;
      empNameInput.value = row.empName;
      departmentInput.value = row.department;
      basicSalaryInput.value = parseFloat(row.basicSalary).toFixed(2);
      payrollMonthInput.value = row.payrollMonth;
      salaryDaysInput.value = row.salaryDays;
      paidLeaveInput.value = row.paidLeave;
      unpaidLeaveInput.value = row.unpaidLeave;
      bonusInput.value = parseFloat(row.bonus).toFixed(2);
      otherDeductionInput.value = parseFloat(row.otherDeductions).toFixed(2);

      calculateSalary(false);
      showToast(`Selected #${row.empId} (${row.empName}) for ${row.payrollMonth}`, 'info', 2000);
    });

    tableBody.appendChild(tr);
  });
}

// Generate Payslip
async function generatePayslip() {
  const empId = parseInt(empIdInput.value.trim(), 10);
  const month = payrollMonthInput.value.trim();

  if (isNaN(empId) || empId <= 0) {
    showToast('Select or enter an Employee ID.', 'error');
    empIdInput.focus();
    return;
  }
  if (!month) {
    showToast('Select a payroll month.', 'error');
    payrollMonthInput.focus();
    return;
  }

  try {
    const res = await fetch(`/api/payroll/${encodeURIComponent(empId)}/${encodeURIComponent(month)}`);
    if (!res.ok) {
      if (res.status === 404) {
        showToast('No saved payroll record found for this employee and month. Click "Save Monthly Payroll" first.', 'error');
        return;
      }
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch payslip.');
    }

    const data = await res.json();
    populatePayslipUI(data);
    showToast(`Payslip generated for ${data.empName} (${data.payrollMonth})`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Populate Payslip Card
function populatePayslipUI(record) {
  document.getElementById('slipMonthBadge').textContent = `Month: ${record.payrollMonth}`;
  document.getElementById('slipEmpId').textContent = `#${record.empId}`;
  document.getElementById('slipEmpName').textContent = record.empName;
  document.getElementById('slipDepartment').textContent = record.department;
  document.getElementById('slipSalaryDays').textContent = `${record.salaryDays} Days`;

  document.getElementById('slipBasic').textContent = formatCurrency(record.basicSalary);
  document.getElementById('slipPaidDays').textContent = `${record.paidLeave} days`;
  document.getElementById('slipUnpaidDays').textContent = record.unpaidLeave;
  document.getElementById('slipLeaveDeduct').textContent = formatCurrency(record.leaveDeduction);
  document.getElementById('slipBonus').textContent = formatCurrency(record.bonus);
  document.getElementById('slipOtherDeduct').textContent = formatCurrency(record.otherDeductions);

  const totalDeductions = parseFloat(record.leaveDeduction) + parseFloat(record.otherDeductions);
  document.getElementById('slipTotalDeduct').textContent = formatCurrency(totalDeductions);
  document.getElementById('slipNetSalary').textContent = formatCurrency(record.netSalary);

  payslipPlaceholder.style.display = 'none';
  payslipDoc.style.display = 'block';
  isPayslipGenerated = true;
}

// Print Payslip
function printPayslip() {
  if (!isPayslipGenerated) {
    showToast('Generate a payslip before printing.', 'error');
    return;
  }
  window.print();
}

// Clear Fields
function clearPayrollFields() {
  payrollMonthInput.value = getCurrentMonthString();
  salaryDaysInput.value = '30';
  paidLeaveInput.value = '0';
  unpaidLeaveInput.value = '0';
  bonusInput.value = '0';
  otherDeductionInput.value = '0';

  resetSummaryLabels();

  payslipDoc.style.display = 'none';
  payslipPlaceholder.style.display = 'flex';
  isPayslipGenerated = false;

  document.querySelectorAll('.data-table tbody tr').forEach((r) => r.classList.remove('selected-row'));
  showToast('Payroll input fields cleared.', 'info', 1800);
}

// Seed Demo Data
async function seedDemoData() {
  btnSeedDemo.disabled = true;
  btnSeedDemo.textContent = 'Loading Demo Data...';

  try {
    const res = await fetch('/api/seed', { method: 'POST' });
    const data = await res.json();

    if (data.message) {
      showToast(data.message, 'success');
    }
    await viewPayrollHistory();
  } catch (err) {
    showToast('Failed to seed demo data: ' + err.message, 'error');
  } finally {
    btnSeedDemo.disabled = false;
    btnSeedDemo.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      Load Demo Data
    `;
  }
}

// Helper to escape HTML characters in dynamic strings
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Table Filter Search
tableFilterInput.addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) {
    renderTable(allRecords);
    return;
  }

  const filtered = allRecords.filter((r) => {
    return (
      String(r.empId).includes(q) ||
      (r.empName && r.empName.toLowerCase().includes(q)) ||
      (r.department && r.department.toLowerCase().includes(q)) ||
      (r.payrollMonth && r.payrollMonth.toLowerCase().includes(q))
    );
  });

  renderTable(filtered);
});

// Event Listeners
btnSaveEmployee.addEventListener('click', saveEmployee);
btnLookupEmp.addEventListener('click', () => lookupEmployee());
btnCalculate.addEventListener('click', () => calculateSalary(true));
btnSavePayroll.addEventListener('click', saveMonthlyPayroll);
btnViewHistory.addEventListener('click', viewPayrollHistory);
btnGeneratePayslip.addEventListener('click', generatePayslip);
btnPrintPayslip.addEventListener('click', printPayslip);
btnQuickPrint.addEventListener('click', printPayslip);
btnClear.addEventListener('click', clearPayrollFields);
btnSeedDemo.addEventListener('click', seedDemoData);

// Realtime calculation triggers on field changes
[basicSalaryInput, salaryDaysInput, paidLeaveInput, unpaidLeaveInput, bonusInput, otherDeductionInput].forEach((input) => {
  input.addEventListener('input', () => {
    if (basicSalaryInput.value.trim()) {
      calculateSalary(false);
    }
  });
});

// Auto-fill on pressing Enter in Employee ID lookup field
empIdInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    lookupEmployee();
  }
});

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initDefaults();
  viewPayrollHistory();
});
