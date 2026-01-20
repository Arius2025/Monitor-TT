<?php
/**
 * Neo Backend Bridge - Final Clean Version
 * Membersihkan tag HTML <pre> dari data API agar bisa dibaca JS
 */
header('Content-Type: application/json');

$url = "https://dkt-jember.promedika.id/update-dkt-2/api/tt";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36');

$response = curl_exec($ch);
curl_close($ch);

if ($response) {
    // Membersihkan tag <pre> atau tag HTML lainnya yang dikirim server pusat
    $clean_json = strip_tags($response);
    echo $clean_json;
} else {
    echo json_encode(["error" => "Koneksi API gagal"]);
}
?>