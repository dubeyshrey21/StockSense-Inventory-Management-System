package com.app.inventory.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.app.inventory.entity.Admin;
import com.app.inventory.repository.AdminRepository;

/** Creates the first admin on startup if there is none. Change this password after first login. */
@Component
public class DataInitializer implements CommandLineRunner {

	private final AdminRepository admins;
	private final PasswordEncoder encoder;

	public DataInitializer(AdminRepository admins, PasswordEncoder encoder) {
		this.admins = admins;
		this.encoder = encoder;
	}

	@Override
	public void run(String... args) {
		if (admins.count() == 0) {
			Admin a = new Admin();
			a.setName("Shop Admin");
			a.setUsername("admin");
			a.setPassword(encoder.encode("Admin@123"));
			admins.save(a);
		}
	}
}
