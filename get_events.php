<?php
// get_events.php
include 'db_connect.php';

$sql = "
    SELECT 
        e.Event_ID, 
        e.Event_Name, 
        e.Start_Date, 
        v.Venue_Name, 
        v.City
    FROM Event e
    JOIN Venue v ON e.Venue_ID = v.Venue_ID
    ORDER BY e.Start_Date
";

$result = $conn->query($sql);
$events = [];

while($row = $result->fetch_assoc()) {
    $events[] = $row;
}

echo json_encode($events);
$conn->close();
?>