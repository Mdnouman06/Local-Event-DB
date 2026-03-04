<?php
// get_report_daily_bookings.php
include 'db_connect.php';

$sql = "
    SELECT 
        DATE(Booking_Date) AS Booking_Day,
        COUNT(Booking_ID) AS Total_Bookings
    FROM Booking
    GROUP BY Booking_Day
    ORDER BY Booking_Day DESC
";

$result = $conn->query($sql);
$report_data = [];

while($row = $result->fetch_assoc()) {
    $report_data[] = $row;
}

echo json_encode($report_data);
$conn->close();
?>