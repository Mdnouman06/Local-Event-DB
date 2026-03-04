<?php
// get_report_event_popularity.php
include 'db_connect.php';

$sql = "
    SELECT 
        e.Event_Name,
        e.Total_Tickets AS Total_Capacity,
        COUNT(b.Booking_ID) AS Tickets_Sold
    FROM Event e
    LEFT JOIN Booking b ON e.Event_ID = b.Event_ID
    GROUP BY e.Event_ID
    ORDER BY Tickets_Sold DESC
";

$result = $conn->query($sql);
$report_data = [];

while($row = $result->fetch_assoc()) {
    $report_data[] = $row;
}

echo json_encode($report_data);
$conn->close();
?>