import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class GenerateBcrypt {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String password = "Admin@123";
        String hashedPassword = encoder.encode(password);
        System.out.println("Password: " + password);
        System.out.println("Bcrypt Hash: " + hashedPassword);
        System.out.println("\nSQL Update Command:");
        System.out.println("UPDATE users SET password = '" + hashedPassword + "' WHERE email = 'admin@trainreservation.com';");
    }
}
