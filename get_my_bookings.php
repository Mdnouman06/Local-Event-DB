<?php
// get_my_bookings.php 
include 'db_connect.php';

$user_id = isset($_GET['userId']) ? intval($_GET['userId']) : 0;

$sql = "
    SELECT 
        b.Booking_ID,
        e.Event_Name, 
        b.Booking_Date
    FROM Booking b
    JOIN Event e ON b.Event_ID = e.Event_ID
    WHERE b.User_ID = $user_id
    ORDER BY b.Booking_Date DESC
";

$result = $conn->query($sql);
$bookings = [];

while($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}
echo json_encode($bookings);
$conn->close();
?>