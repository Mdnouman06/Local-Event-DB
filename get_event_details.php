<?php
// get_event_details.php 
include 'db_connect.php';

$event_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

$sql = "
    SELECT 
        e.Event_Name, e.Start_Date,
        v.Venue_Name, v.Address, v.City, v.Capacity,
        u.Username AS Organizer_Name
    FROM Event e
    JOIN Venue v ON e.Venue_ID = v.Venue_ID
    LEFT JOIN User u ON e.Organizer_ID = u.User_ID
    WHERE e.Event_ID = $event_id
";

$result = $conn->query($sql);
$event_details = $result->fetch_assoc();

echo json_encode($event_details);
$conn->close();
?>