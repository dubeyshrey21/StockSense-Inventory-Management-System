package com.app.inventory.service;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.app.inventory.entity.Admin;
import com.app.inventory.entity.Customer;
import com.app.inventory.repository.AdminRepository;
import com.app.inventory.repository.CustomerRepository;

@Service
public class AuthService {

	private final AdminRepository admins;
	private final CustomerRepository customers;
	private final PasswordEncoder encoder;

	public AuthService(AdminRepository admins, CustomerRepository customers, PasswordEncoder encoder) {
		this.admins = admins;
		this.customers = customers;
		this.encoder = encoder;
	}

	@Transactional
	public Customer registerCustomer(String name, String email, String phone, String rawPassword) {
		String mail = email.trim().toLowerCase();
		if (customers.existsByEmail(mail))
			throw new IllegalArgumentException("Email is already registered");
		Customer c = new Customer();
		c.setName(name.trim());
		c.setEmail(mail);
		c.setPhone(phone);
		c.setPassword(encoder.encode(rawPassword));
		return customers.save(c);
	}

	@Transactional
	public Admin registerAdmin(String name, String username, String rawPassword) {
		String user = username.trim();
		if (admins.existsByUsername(user))
			throw new IllegalArgumentException("Username is already taken");
		Admin a = new Admin();
		a.setName(name.trim());
		a.setUsername(user);
		a.setPassword(encoder.encode(rawPassword));
		return admins.save(a);
	}

	public Customer loginCustomer(String email, String rawPassword) {
		Customer c = customers.findByEmail(email.trim().toLowerCase())
				.orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
		if (!encoder.matches(rawPassword, c.getPassword()))
			throw new BadCredentialsException("Invalid email or password");
		return c;
	}

	public Admin loginAdmin(String username, String rawPassword) {
		Admin a = admins.findByUsername(username.trim())
				.orElseThrow(() -> new BadCredentialsException("Invalid username or password"));
		if (!encoder.matches(rawPassword, a.getPassword()))
			throw new BadCredentialsException("Invalid username or password");
		return a;
	}
}
