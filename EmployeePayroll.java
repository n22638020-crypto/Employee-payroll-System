import javax.swing.*;
import javax.swing.border.TitledBorder;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.*;
import java.awt.print.PrinterException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.*;
import java.time.YearMonth;

public class EmployeePayroll extends JFrame {

    private static final String DB_URL =
            "jdbc:mysql://localhost:3306/payroll_db";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "root@123";

    private final JTextField idField = new JTextField();
    private final JTextField nameField = new JTextField();
    private final JTextField departmentField = new JTextField();
    private final JTextField basicField = new JTextField();

    private final JTextField monthField =
            new JTextField(YearMonth.now().toString());
    private final JTextField salaryDaysField = new JTextField("30");
    private final JTextField paidLeaveField = new JTextField("0");
    private final JTextField unpaidLeaveField = new JTextField("0");
    private final JTextField bonusField = new JTextField("0");
    private final JTextField otherDeductionField = new JTextField("0");

    private final JLabel dailyRateLabel = new JLabel("Daily rate: Rs. 0.00");
    private final JLabel leaveDeductionLabel =
            new JLabel("Leave deduction: Rs. 0.00");
    private final JLabel netSalaryLabel =
            new JLabel("Net salary: Rs. 0.00");

    private final JTextArea payslipArea = new JTextArea();
    private final DefaultTableModel tableModel =
            new DefaultTableModel(
                    new String[]{"ID", "Name", "Department", "Basic",
                            "Month", "Paid Leave", "Unpaid Leave",
                            "Leave Deduction", "Net Salary"}, 0) {
                @Override
                public boolean isCellEditable(int row, int column) {
                    return false;
                }
            };

    private final JTable payrollTable = new JTable(tableModel);

    public EmployeePayroll() {
        setTitle("Employee Payroll Management System");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1200, 820);
        setLocationRelativeTo(null);
        getContentPane().setBackground(new Color(245, 248, 252));

        Font labelFont = new Font("Segoe UI", Font.BOLD, 15);
        Font fieldFont = new Font("Segoe UI", Font.PLAIN, 15);
        Font tableFont = new Font("Segoe UI", Font.PLAIN, 14);

        JPanel employeePanel = new JPanel(new GridLayout(4, 2, 10, 10));
        employeePanel.setBackground(Color.WHITE);
        employeePanel.setBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(new Color(96, 165, 250), 1),
                        "Employee Details",
                        TitledBorder.DEFAULT_JUSTIFICATION,
                        TitledBorder.DEFAULT_POSITION,
                        new Font("Segoe UI", Font.BOLD, 15),
                        new Color(30, 41, 59)));

        addField(employeePanel, "Employee ID:", idField);
        addField(employeePanel, "Employee Name:", nameField);
        addField(employeePanel, "Department:", departmentField);
        addField(employeePanel, "Basic Monthly Salary:", basicField);

        JPanel payrollPanel = new JPanel(new GridLayout(6, 2, 10, 10));
        payrollPanel.setBackground(Color.WHITE);
        payrollPanel.setBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(new Color(45, 212, 191), 1),
                        "Monthly Payroll",
                        TitledBorder.DEFAULT_JUSTIFICATION,
                        TitledBorder.DEFAULT_POSITION,
                        new Font("Segoe UI", Font.BOLD, 15),
                        new Color(30, 41, 59)));

        addField(payrollPanel, "Payroll Month (YYYY-MM):", monthField);
        addField(payrollPanel, "Salary Days:", salaryDaysField);
        addField(payrollPanel, "Paid Leave Days:", paidLeaveField);
        addField(payrollPanel, "Unpaid Leave Days:", unpaidLeaveField);
        addField(payrollPanel, "Bonus:", bonusField);
        addField(payrollPanel, "Other Deductions:", otherDeductionField);

        JPanel inputPanel = new JPanel(new GridLayout(1, 2, 12, 12));
        inputPanel.setBackground(new Color(245, 248, 252));
        inputPanel.add(employeePanel);
        inputPanel.add(payrollPanel);

        JButton employeeButton = new JButton("Save Employee");
        JButton calculateButton = new JButton("Calculate Salary");
        JButton savePayrollButton = new JButton("Save Monthly Payroll");
        JButton historyButton = new JButton("View Payroll History");
        JButton payslipButton = new JButton("Generate Payslip");
        JButton printButton = new JButton("Print Payslip");
        JButton clearButton = new JButton("Clear");

        styleButton(employeeButton, new Color(59, 130, 246));
        styleButton(calculateButton, new Color(34, 197, 94));
        styleButton(savePayrollButton, new Color(168, 85, 247));
        styleButton(historyButton, new Color(245, 158, 11));
        styleButton(payslipButton, new Color(20, 184, 166));
        styleButton(printButton, new Color(96, 165, 250));
        styleButton(clearButton, new Color(239, 68, 68));

        JPanel buttonPanel = new JPanel(new FlowLayout(FlowLayout.CENTER, 8, 8));
        buttonPanel.setBackground(new Color(245, 248, 252));
        buttonPanel.add(employeeButton);
        buttonPanel.add(calculateButton);
        buttonPanel.add(savePayrollButton);
        buttonPanel.add(historyButton);
        buttonPanel.add(payslipButton);
        buttonPanel.add(printButton);
        buttonPanel.add(clearButton);

        JPanel resultPanel = new JPanel(new GridLayout(1, 3, 10, 5));
        resultPanel.setBackground(Color.WHITE);
        resultPanel.setBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(new Color(99, 102, 241), 1),
                        "Salary Summary",
                        TitledBorder.DEFAULT_JUSTIFICATION,
                        TitledBorder.DEFAULT_POSITION,
                        new Font("Segoe UI", Font.BOLD, 15),
                        new Color(30, 41, 59)));
        resultPanel.add(dailyRateLabel);
        resultPanel.add(leaveDeductionLabel);
        resultPanel.add(netSalaryLabel);

        dailyRateLabel.setFont(labelFont);
        leaveDeductionLabel.setFont(labelFont);
        netSalaryLabel.setFont(labelFont);
        dailyRateLabel.setForeground(new Color(30, 41, 59));
        leaveDeductionLabel.setForeground(new Color(30, 41, 59));
        netSalaryLabel.setForeground(new Color(22, 163, 74));

        payrollTable.setAutoCreateRowSorter(true);
        payrollTable.setFont(tableFont);
        payrollTable.setRowHeight(28);
        payrollTable.setSelectionBackground(new Color(191, 219, 254));
        payrollTable.setSelectionForeground(new Color(15, 23, 42));
        payrollTable.setGridColor(new Color(203, 213, 225));
        payrollTable.setForeground(new Color(30, 41, 59));
        payrollTable.setBackground(Color.WHITE);
        payrollTable.getTableHeader().setFont(new Font("Segoe UI", Font.BOLD, 14));
        payrollTable.getTableHeader().setForeground(new Color(30, 41, 59));
        payrollTable.getTableHeader().setBackground(new Color(226, 232, 240));
        JScrollPane tableScroll = new JScrollPane(payrollTable);
        tableScroll.setBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(new Color(59, 130, 246), 1),
                        "Monthly Payroll Records",
                        TitledBorder.DEFAULT_JUSTIFICATION,
                        TitledBorder.DEFAULT_POSITION,
                        new Font("Segoe UI", Font.BOLD, 15),
                        new Color(30, 41, 59)));

        payslipArea.setEditable(false);
        payslipArea.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 15));
        payslipArea.setBackground(Color.WHITE);
        payslipArea.setForeground(new Color(30, 41, 59));
        payslipArea.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));
        JScrollPane slipScroll = new JScrollPane(payslipArea);
        slipScroll.setBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(new Color(20, 184, 166), 1),
                        "Payslip",
                        TitledBorder.DEFAULT_JUSTIFICATION,
                        TitledBorder.DEFAULT_POSITION,
                        new Font("Segoe UI", Font.BOLD, 15),
                        new Color(30, 41, 59)));

        JPanel bottomPanel = new JPanel(new GridLayout(1, 2, 10, 10));
        bottomPanel.setBackground(new Color(245, 248, 252));
        bottomPanel.add(tableScroll);
        bottomPanel.add(slipScroll);

        JPanel topPanel = new JPanel(new BorderLayout(8, 8));
        topPanel.setBackground(new Color(245, 248, 252));
        topPanel.add(inputPanel, BorderLayout.CENTER);
        topPanel.add(buttonPanel, BorderLayout.SOUTH);

        setLayout(new BorderLayout(10, 10));
        add(topPanel, BorderLayout.NORTH);
        add(resultPanel, BorderLayout.CENTER);
        add(bottomPanel, BorderLayout.SOUTH);

        bottomPanel.setPreferredSize(new Dimension(1100, 300));

        setFieldStyles();
        applyModernTheme(this.getContentPane());
        getContentPane().setBackground(new Color(239, 246, 255));
        employeePanel.setBackground(new Color(219, 234, 254));
        payrollPanel.setBackground(new Color(204, 251, 241));
        inputPanel.setBackground(new Color(239, 246, 255));
        buttonPanel.setBackground(new Color(239, 246, 255));
        resultPanel.setBackground(new Color(237, 233, 254));
        topPanel.setBackground(new Color(239, 246, 255));
        bottomPanel.setBackground(new Color(239, 246, 255));
        payrollTable.getTableHeader().setBackground(new Color(191, 219, 254));
        tableScroll.getViewport().setBackground(Color.WHITE);
        payslipArea.setBackground(new Color(236, 253, 245));
        slipScroll.getViewport().setBackground(new Color(236, 253, 245));

        employeeButton.addActionListener(e -> safeRun(this::saveEmployee));
        calculateButton.addActionListener(e -> safeRun(this::calculateSalary));
        savePayrollButton.addActionListener(
                e -> safeRun(this::savePayroll));
        historyButton.addActionListener(e -> safeRun(this::viewHistory));
        payslipButton.addActionListener(e -> safeRun(this::generatePayslip));
        printButton.addActionListener(e -> printPayslip());
        clearButton.addActionListener(e -> clearPayrollFields());

        payrollTable.addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                int row = payrollTable.getSelectedRow();
                if (row >= 0) {
                    int modelRow = payrollTable.convertRowIndexToModel(row);
                    idField.setText(
                            tableModel.getValueAt(modelRow, 0).toString());
                    monthField.setText(
                            tableModel.getValueAt(modelRow, 4).toString());
                    safeRun(EmployeePayroll.this::loadEmployee);
                }
            }
        });

        setVisible(true);
    }

    private void setFieldStyles() {
        Font fieldFont = new Font("Segoe UI", Font.PLAIN, 15);
        idField.setFont(fieldFont);
        nameField.setFont(fieldFont);
        departmentField.setFont(fieldFont);
        basicField.setFont(fieldFont);
        monthField.setFont(fieldFont);
        salaryDaysField.setFont(fieldFont);
        paidLeaveField.setFont(fieldFont);
        unpaidLeaveField.setFont(fieldFont);
        bonusField.setFont(fieldFont);
        otherDeductionField.setFont(fieldFont);

        Color fieldBg = Color.WHITE;
        Color fieldText = new Color(15, 23, 42);
        Color fieldBorder = new Color(148, 163, 184);

        idField.setBackground(fieldBg);
        nameField.setBackground(fieldBg);
        departmentField.setBackground(fieldBg);
        basicField.setBackground(fieldBg);
        monthField.setBackground(fieldBg);
        salaryDaysField.setBackground(fieldBg);
        paidLeaveField.setBackground(fieldBg);
        unpaidLeaveField.setBackground(fieldBg);
        bonusField.setBackground(fieldBg);
        otherDeductionField.setBackground(fieldBg);

        idField.setForeground(fieldText);
        nameField.setForeground(fieldText);
        departmentField.setForeground(fieldText);
        basicField.setForeground(fieldText);
        monthField.setForeground(fieldText);
        salaryDaysField.setForeground(fieldText);
        paidLeaveField.setForeground(fieldText);
        unpaidLeaveField.setForeground(fieldText);
        bonusField.setForeground(fieldText);
        otherDeductionField.setForeground(fieldText);

        idField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        nameField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        departmentField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        basicField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        monthField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        salaryDaysField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        paidLeaveField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        unpaidLeaveField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        bonusField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
        otherDeductionField.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(fieldBorder, 1),
                BorderFactory.createEmptyBorder(4, 6, 4, 6)));
    }

    private void applyModernTheme(Container container) {
        container.setBackground(new Color(245, 248, 252));

        for (Component component : container.getComponents()) {
            if (component instanceof Container) {
                applyModernTheme((Container) component);
            }

            if (component instanceof JLabel) {
                JLabel label = (JLabel) component;
                label.setFont(new Font("Segoe UI", Font.BOLD, 15));
                label.setForeground(new Color(30, 41, 59));
            }
            if (component instanceof JButton) {
                JButton button = (JButton) component;
                button.setFont(new Font("Segoe UI", Font.BOLD, 14));
                button.setFocusPainted(false);
                button.setBorder(BorderFactory.createCompoundBorder(
                        BorderFactory.createLineBorder(new Color(255, 255, 255), 1),
                        BorderFactory.createEmptyBorder(7, 14, 7, 14)));
            }
            if (component instanceof JTextField) {
                JTextField field = (JTextField) component;
                field.setFont(new Font("Segoe UI", Font.PLAIN, 15));
                field.setBackground(Color.WHITE);
                field.setForeground(new Color(15, 23, 42));
            }
            if (component instanceof JTable) {
                JTable table = (JTable) component;
                table.setFont(new Font("Segoe UI", Font.PLAIN, 14));
                table.setForeground(new Color(30, 41, 59));
                table.setBackground(Color.WHITE);
            }
        }
    }

    private void styleButton(JButton button, Color background) {
        button.setBackground(background);
        button.setForeground(new Color(15, 23, 42));
        button.setFont(new Font("Segoe UI", Font.BOLD, 13));
        button.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(255, 255, 255), 1),
                BorderFactory.createEmptyBorder(8, 14, 8, 14)));
        button.setFocusPainted(false);
        button.setCursor(new Cursor(Cursor.HAND_CURSOR));
        button.setOpaque(true);
    }

    private void addField(JPanel panel, String label, JTextField field) {
        panel.add(new JLabel(label));
        panel.add(field);
    }

    private Connection connect() throws SQLException {
        return DriverManager.getConnection(
                DB_URL, DB_USER, DB_PASSWORD);
    }

    private void safeRun(SqlAction action) {
        try {
            action.run();
        } catch (Exception ex) {
            JOptionPane.showMessageDialog(
                    this, ex.getMessage(), "Error",
                    JOptionPane.ERROR_MESSAGE);
        }
    }

    @FunctionalInterface
    private interface SqlAction {
        void run() throws Exception;
    }

    private int employeeId() {
        int id = Integer.parseInt(idField.getText().trim());
        if (id <= 0) {
            throw new IllegalArgumentException(
                    "Employee ID must be positive.");
        }
        return id;
    }

    private BigDecimal amount(JTextField field, String label) {
        BigDecimal value = new BigDecimal(field.getText().trim());

        if (value.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    label + " cannot be negative.");
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private int nonNegativeInt(JTextField field, String label) {
        int value = Integer.parseInt(field.getText().trim());
        if (value < 0) {
            throw new IllegalArgumentException(
                    label + " cannot be negative.");
        }
        return value;
    }

    private void saveEmployee() throws SQLException {
        int id = employeeId();
        String name = nameField.getText().trim();
        String department = departmentField.getText().trim();
        BigDecimal basic = amount(basicField, "Basic salary");

        if (name.isEmpty() || department.isEmpty()) {
            throw new IllegalArgumentException(
                    "Enter employee name and department.");
        }

        String sql = "INSERT INTO employees " +
                "(emp_id, emp_name, department, basic_salary) " +
                "VALUES (?, ?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE emp_name=VALUES(emp_name), " +
                "department=VALUES(department), " +
                "basic_salary=VALUES(basic_salary)";

        try (Connection con = connect();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.setString(2, name);
            ps.setString(3, department);
            ps.setBigDecimal(4, basic);
            ps.executeUpdate();
        }

        JOptionPane.showMessageDialog(
                this, "Employee details saved successfully.");
    }

    private Payroll calculateSalary() {
        int days = Integer.parseInt(salaryDaysField.getText().trim());
        int paidLeave = nonNegativeInt(paidLeaveField, "Paid leave");
        int unpaidLeave = nonNegativeInt(unpaidLeaveField, "Unpaid leave");

        BigDecimal basic = amount(basicField, "Basic salary");
        BigDecimal bonus = amount(bonusField, "Bonus");
        BigDecimal other = amount(otherDeductionField, "Other deductions");

        if (days <= 0 || days > 366) {
            throw new IllegalArgumentException(
                    "Salary days must be between 1 and 366.");
        }

        if (paidLeave + unpaidLeave > days) {
            throw new IllegalArgumentException(
                    "Total leave cannot exceed salary days.");
        }

        BigDecimal dailyRate = basic.divide(
                BigDecimal.valueOf(days), 2, RoundingMode.HALF_UP);

        BigDecimal leaveDeduction = basic.multiply(
                BigDecimal.valueOf(unpaidLeave))
                .divide(BigDecimal.valueOf(days), 2, RoundingMode.HALF_UP);

        BigDecimal net = basic.add(bonus)
                .subtract(leaveDeduction)
                .subtract(other);

        if (net.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Deductions cannot exceed earnings.");
        }

        dailyRateLabel.setText("Daily rate: Rs. " + dailyRate);
        leaveDeductionLabel.setText(
                "Leave deduction: Rs. " + leaveDeduction);
        netSalaryLabel.setText("Net salary: Rs. " + net);

        return new Payroll(days, paidLeave, unpaidLeave, basic,
                bonus, other, leaveDeduction, net);
    }

    private static class Payroll {
        int days, paidLeave, unpaidLeave;
        BigDecimal basic, bonus, other, leaveDeduction, net;

        Payroll(int days, int paidLeave, int unpaidLeave,
                BigDecimal basic, BigDecimal bonus, BigDecimal other,
                BigDecimal leaveDeduction, BigDecimal net) {
            this.days = days;
            this.paidLeave = paidLeave;
            this.unpaidLeave = unpaidLeave;
            this.basic = basic;
            this.bonus = bonus;
            this.other = other;
            this.leaveDeduction = leaveDeduction;
            this.net = net;
        }
    }

    private String validMonth() {
        String month = monthField.getText().trim();
        try {
            YearMonth.parse(month);
            return month;
        } catch (Exception ex) {
            throw new IllegalArgumentException(
                    "Enter month as YYYY-MM, for example 2026-10.");
        }
    }

    private void savePayroll() throws SQLException {
        int id = employeeId();
        String month = validMonth();
        Payroll p = calculateSalary();

        String sql = "INSERT INTO monthly_payroll " +
                "(emp_id, payroll_month, salary_days, paid_leave, " +
                "unpaid_leave, bonus, other_deductions, " +
                "leave_deduction, net_salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection con = connect()) {
            // Verify the employee exists.
            try (PreparedStatement check = con.prepareStatement(
                    "SELECT emp_id FROM employees WHERE emp_id=?")) {
                check.setInt(1, id);
                try (ResultSet rs = check.executeQuery()) {
                    if (!rs.next()) {
                        throw new IllegalArgumentException(
                                "Save the employee details first.");
                    }
                }
            }

            try (PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setInt(1, id);
                ps.setString(2, month);
                ps.setInt(3, p.days);
                ps.setInt(4, p.paidLeave);
                ps.setInt(5, p.unpaidLeave);
                ps.setBigDecimal(6, p.bonus);
                ps.setBigDecimal(7, p.other);
                ps.setBigDecimal(8, p.leaveDeduction);
                ps.setBigDecimal(9, p.net);
                ps.executeUpdate();
            }
        }

        JOptionPane.showMessageDialog(
                this, "Monthly payroll saved: Rs. " + p.net);
        viewHistory();
    }

    private void viewHistory() throws SQLException {
        tableModel.setRowCount(0);

        String sql = "SELECT e.emp_id, e.emp_name, e.department, " +
                "e.basic_salary, p.payroll_month, p.paid_leave, " +
                "p.unpaid_leave, p.leave_deduction, p.net_salary " +
                "FROM monthly_payroll p JOIN employees e " +
                "ON e.emp_id=p.emp_id ORDER BY p.payroll_month DESC, e.emp_id";

        try (Connection con = connect();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                tableModel.addRow(new Object[]{
                        rs.getInt("emp_id"),
                        rs.getString("emp_name"),
                        rs.getString("department"),
                        rs.getBigDecimal("basic_salary"),
                        rs.getString("payroll_month"),
                        rs.getInt("paid_leave"),
                        rs.getInt("unpaid_leave"),
                        rs.getBigDecimal("leave_deduction"),
                        rs.getBigDecimal("net_salary")
                });
            }
        }
    }

    private void loadEmployee() throws SQLException {
        String sql = "SELECT * FROM employees WHERE emp_id=?";

        try (Connection con = connect();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, employeeId());

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    nameField.setText(rs.getString("emp_name"));
                    departmentField.setText(rs.getString("department"));
                    basicField.setText(rs.getBigDecimal("basic_salary").toString());
                }
            }
        }
    }

    private void generatePayslip() throws SQLException {
        int id = employeeId();
        String month = validMonth();

        String sql = "SELECT e.emp_name, e.department, e.basic_salary, " +
                "p.* FROM monthly_payroll p JOIN employees e " +
                "ON e.emp_id=p.emp_id " +
                "WHERE p.emp_id=? AND p.payroll_month=?";

        try (Connection con = connect();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.setString(2, month);

            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    throw new IllegalArgumentException(
                            "No payroll found for this employee and month.");
                }

                payslipArea.setText(
                        "        EMPLOYEE PAYSLIP\n" +
                        "================================\n" +
                        "Payroll Month : " + month + "\n" +
                        "Employee ID   : " + id + "\n" +
                        "Employee Name : " + rs.getString("emp_name") + "\n" +
                        "Department    : " + rs.getString("department") + "\n" +
                        "--------------------------------\n" +
                        "Basic Salary  : Rs. " + rs.getBigDecimal("basic_salary") + "\n" +
                        "Salary Days   : " + rs.getInt("salary_days") + "\n" +
                        "Paid Leave    : " + rs.getInt("paid_leave") + "\n" +
                        "Unpaid Leave  : " + rs.getInt("unpaid_leave") + "\n" +
                        "Bonus         : Rs. " + rs.getBigDecimal("bonus") + "\n" +
                        "Leave Deduct. : Rs. " + rs.getBigDecimal("leave_deduction") + "\n" +
                        "Other Deduct. : Rs. " + rs.getBigDecimal("other_deductions") + "\n" +
                        "--------------------------------\n" +
                        "NET SALARY    : Rs. " + rs.getBigDecimal("net_salary") + "\n" +
                        "================================\n"
                );
            }
        }
    }

    private void printPayslip() {
        if (payslipArea.getText().trim().isEmpty()) {
            JOptionPane.showMessageDialog(
                    this, "Generate a payslip before printing.");
            return;
        }

        try {
            payslipArea.print();
        } catch (PrinterException ex) {
            JOptionPane.showMessageDialog(
                    this, "Printing failed: " + ex.getMessage());
        }
    }

    private void clearPayrollFields() {
        monthField.setText(YearMonth.now().toString());
        salaryDaysField.setText("30");
        paidLeaveField.setText("0");
        unpaidLeaveField.setText("0");
        bonusField.setText("0");
        otherDeductionField.setText("0");
        dailyRateLabel.setText("Daily rate: Rs. 0.00");
        leaveDeductionLabel.setText("Leave deduction: Rs. 0.00");
        netSalaryLabel.setText("Net salary: Rs. 0.00");
        payslipArea.setText("");
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(
                        UIManager.getSystemLookAndFeelClassName());
            } catch (Exception ignored) {
                // Use default Swing look and feel.
            }
            new EmployeePayroll();
        });
    }
}