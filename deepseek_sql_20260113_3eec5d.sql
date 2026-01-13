CREATE DATABASE temp_sms_receiver;

USE temp_sms_receiver;

-- ভার্চুয়াল নম্বরগুলোর টেবিল
CREATE TABLE virtual_numbers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    number VARCHAR(20) NOT NULL UNIQUE,
    country_code VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    user_ip VARCHAR(45),
    user_agent TEXT
);

-- এসএমএস মেসেজ টেবিল
CREATE TABLE sms_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    virtual_number_id INT,
    sender VARCHAR(50),
    message TEXT NOT NULL,
    service_type VARCHAR(50),
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (virtual_number_id) REFERENCES virtual_numbers(id)
);

-- সার্ভিস টেবিল (যেসব সাইটে ব্যবহার করা যাবে)
CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE,
    icon VARCHAR(20),
    is_popular BOOLEAN DEFAULT FALSE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- স্ট্যাটিস্টিক্স টেবিল
CREATE TABLE statistics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE UNIQUE,
    numbers_generated INT DEFAULT 0,
    sms_received INT DEFAULT 0,
    popular_service VARCHAR(100)
);