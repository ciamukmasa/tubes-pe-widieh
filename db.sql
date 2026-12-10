CREATE DATABASE IF NOT EXISTS db_youcy;
USE db_youcy;

-- Tabel Pengguna (Sign In & Register)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'member') DEFAULT 'member'
);

-- Tabel Produk Pakaian
CREATE TABLE produk (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(150) NOT NULL,
    gender ENUM('Wanita', 'Pria', 'Unisex') NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    harga INT NOT NULL,
    stok INT NOT NULL,
    ukuran VARCHAR(50) NOT NULL,
    gambar TEXT NOT NULL
);

-- Akun Bawaan (Password semua akun: 123456)
INSERT INTO users (nama, email, password, role) VALUES 
('Admin YOUCY', 'admin@youcy.id', '123456', 'admin'),
('Nadia Putri', 'member@youcy.id', '123456', 'member');

-- Data Katalog Awal
INSERT INTO produk (nama, gender, kategori, harga, stok, ukuran, gambar) VALUES
('AIRism Katun T-Shirt Oversize', 'Unisex', 'Atasan', 199000, 25, 'S,M,L,XL', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80'),
('Celana Lebar Lipit (Pleated Wide)', 'Wanita', 'Bawahan', 499000, 14, 'S,M,L', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80'),
('Sweater Rajut Extra Fine Merino', 'Wanita', 'Knitwear', 449000, 18, 'S,M,L,XL', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80'),
('Kemeja Linen Blend Kerah Tegak', 'Pria', 'Atasan', 399000, 20, 'M,L,XL', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80'),
('Jaket Utilitas Katun Twill', 'Pria', 'Outerwear', 699000, 10, 'M,L,XL', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80'),
('Celana Chino Rileks Tapered', 'Pria', 'Bawahan', 499000, 16, 'S,M,L,XL', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80');
('kekursi 2', 'Pria', 'Bawahan', 499000, 16, 'S,M,L,XL', 'https://media.istockphoto.com/id/1207049471/id/vektor/pria-cantik-duduk-di-kursi-model-pria-berpose-karakter-kartun-laki-laki-dalam-pakaian-mode.jpg?s=1024x1024&w=is&k=20&c=Ypu5Ty_dDJHmw4HH4xkwcUADqF1jI_1Kr1dyc4kMgEE=');

