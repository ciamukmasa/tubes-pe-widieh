<?php
header("Content-Type: application/json");
include "koneksi.php";

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'read':
        $res = mysqli_query($conn, "SELECT * FROM produk ORDER BY id DESC");
        $data = [];
        while ($row = mysqli_fetch_assoc($res)) {
            $row['id'] = (int)$row['id'];
            $row['harga'] = (int)$row['harga'];
            $row['stok'] = (int)$row['stok'];
            $row['ukuran'] = explode(',', $row['ukuran']);
            // Pastikan path gambar mengarah ke folder uploads/ jika bukan URL eksternal
            if (!filter_var($row['gambar'], FILTER_VALIDATE_URL) && !empty($row['gambar'])) {
                $row['gambar'] = 'uploads/' . $row['gambar'];
            }
            $data[] = $row;
        }
        echo json_encode($data);
        break;

    case 'create':
        $nama     = mysqli_real_escape_string($conn, $_POST['nama']);
        $gender   = mysqli_real_escape_string($conn, $_POST['gender']);
        $kategori = mysqli_real_escape_string($conn, $_POST['kategori']);
        $harga    = (int)$_POST['harga'];
        $stok     = (int)$_POST['stok'];
        $ukuran   = mysqli_real_escape_string($conn, $_POST['ukuran']);
        
        $namaFileGambar = '';
        if (isset($_FILES['gambar']) && $_FILES['gambar']['error'] === 0) {
            $ekstensi = pathinfo($_FILES['gambar']['name'], PATHINFO_EXTENSION);
            $namaFileGambar = time() . '_' . uniqid() . '.' . $ekstensi;
            move_uploaded_file($_FILES['gambar']['tmp_name'], 'uploads/' . $namaFileGambar);
        }

        $q = "INSERT INTO produk (nama, gender, kategori, harga, stok, ukuran, gambar) 
              VALUES ('$nama', '$gender', '$kategori', $harga, $stok, '$ukuran', '$namaFileGambar')";
        echo json_encode(["status" => mysqli_query($conn, $q) ? "success" : "error"]);
        break;

    case 'update':
        $id       = (int)$_POST['id'];
        $nama     = mysqli_real_escape_string($conn, $_POST['nama']);
        $gender   = mysqli_real_escape_string($conn, $_POST['gender']);
        $kategori = mysqli_real_escape_string($conn, $_POST['kategori']);
        $harga    = (int)$_POST['harga'];
        $stok     = (int)$_POST['stok'];
        $ukuran   = mysqli_real_escape_string($conn, $_POST['ukuran']);
        $gambarLama = $_POST['gambarLama'] ?? '';

        $namaFileGambar = $gambarLama;
        if (isset($_FILES['gambar']) && $_FILES['gambar']['error'] === 0) {
            $ekstensi = pathinfo($_FILES['gambar']['name'], PATHINFO_EXTENSION);
            $namaFileGambar = time() . '_' . uniqid() . '.' . $ekstensi;
            move_uploaded_file($_FILES['gambar']['tmp_name'], 'uploads/' . $namaFileGambar);
        }

        $q = "UPDATE produk SET nama='$nama', gender='$gender', kategori='$kategori', 
              harga=$harga, stok=$stok, ukuran='$ukuran', gambar='$namaFileGambar' WHERE id=$id";
        echo json_encode(["status" => mysqli_query($conn, $q) ? "success" : "error"]);
        break;

    case 'delete':
        $id = (int)$_GET['id'];
        $q = "DELETE FROM produk WHERE id=$id";
        echo json_encode(["status" => mysqli_query($conn, $q) ? "success" : "error"]);
        break;

    case 'checkout':
        $input = json_decode(file_get_contents("php://input"), true);
        foreach ($input['items'] as $item) {
            $id  = (int)$item['id'];
            $qty = (int)$item['qty'];
            mysqli_query($conn, "UPDATE produk SET stok = GREATEST(0, stok - $qty) WHERE id = $id");
        }
        echo json_encode(["status" => "success"]);
        break;

    case 'login':
        $input = json_decode(file_get_contents("php://input"), true);
        $email    = mysqli_real_escape_string($conn, $input['email']);
        $password = mysqli_real_escape_string($conn, $input['password']);
        $res = mysqli_query($conn, "SELECT id, nama, email, role FROM users WHERE email='$email' AND password='$password'");
        if ($user = mysqli_fetch_assoc($res)) {
            echo json_encode(["status" => "success", "user" => $user]);
        } else {
            echo json_encode(["status" => "error", "message" => "Email atau kata sandi salah!"]);
        }
        break;

    case 'register':
        $input = json_decode(file_get_contents("php://input"), true);
        $nama     = mysqli_real_escape_string($conn, $input['nama']);
        $email    = mysqli_real_escape_string($conn, $input['email']);
        $password = mysqli_real_escape_string($conn, $input['password']);
        $role     = mysqli_real_escape_string($conn, $input['role']);

        $cek = mysqli_query($conn, "SELECT id FROM users WHERE email='$email'");
        if (mysqli_num_rows($cek) > 0) {
            echo json_encode(["status" => "error", "message" => "Email sudah terdaftar!"]);
            break;
        }

        $q = "INSERT INTO users (nama, email, password, role) VALUES ('$nama', '$email', '$password', '$role')";
        if (mysqli_query($conn, $q)) {
            $id = mysqli_insert_id($conn);
            echo json_encode([
                "status" => "success",
                "user" => ["id" => $id, "nama" => $nama, "email" => $email, "role" => $role]
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Gagal mendaftar."]);
        }
        break;
}
?>