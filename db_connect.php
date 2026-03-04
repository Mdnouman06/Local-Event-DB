<?php
// db_connect.php
$servername = "localhost";
$username = "root";       // Default XAMPP username
$password = "";           // Default XAMPP password
$dbname = "event_system"; // The database name you created

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " ." $conn->connect_error");
}

// Get JSON data from the request body 
$data = json_decode(file_get_contents('php://input'), true);

// Set header to return JSON
header('Content-Type: application/json');
?>