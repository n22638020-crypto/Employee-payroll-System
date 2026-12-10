import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class CreateDB {

    private static final String SERVER_URL = "jdbc:mysql://localhost:3306/";
    private static final String DATABASE_URL =
            "jdbc:mysql://localhost:3306/payroll_db";
    private static final String USER = "root";
    private static final String PASSWORD = "root@123";

    public static void main(String[] args)
            throws ClassNotFoundException, SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new ClassNotFoundException(
                    "MySQL Connector/J was not found. Add " +
                    "mysql-connector-j-26.10.0.jar to the project classpath.",
                    e);
        }

        createDatabase();
        createTables();
        System.out.println(
                "Database 'payroll_db' and required tables are ready.");
    }

    private static void createDatabase() throws SQLException {
        try (Connection connection =
                     DriverManager.getConnection(SERVER_URL, USER, PASSWORD);
             Statement statement = connection.createStatement()) {
            statement.execute(
                    "CREATE DATABASE IF NOT EXISTS payroll_db");
        }
    }

    private static void createTables() throws SQLException {
        try (Connection connection =
                     DriverManager.getConnection(DATABASE_URL, USER, PASSWORD);
             Statement statement = connection.createStatement()) {
            statement.execute(
                    "CREATE TABLE IF NOT EXISTS employees (" +
                    "emp_id INT NOT NULL PRIMARY KEY, " +
                    "emp_name VARCHAR(100) NOT NULL, " +
                    "department VARCHAR(100) NOT NULL, " +
                    "basic_salary DECIMAL(12, 2) NOT NULL)");

            statement.execute(
                    "CREATE TABLE IF NOT EXISTS monthly_payroll (" +
                    "emp_id INT NOT NULL, " +
                    "payroll_month CHAR(7) NOT NULL, " +
                    "salary_days INT NOT NULL, " +
                    "paid_leave INT NOT NULL, " +
                    "unpaid_leave INT NOT NULL, " +
                    "bonus DECIMAL(12, 2) NOT NULL, " +
                    "other_deductions DECIMAL(12, 2) NOT NULL, " +
                    "leave_deduction DECIMAL(12, 2) NOT NULL, " +
                    "net_salary DECIMAL(12, 2) NOT NULL, " +
                    "PRIMARY KEY (emp_id, payroll_month), " +
                    "CONSTRAINT fk_monthly_payroll_employee " +
                    "FOREIGN KEY (emp_id) REFERENCES employees (emp_id))");
        }
    }
}
