const INCIDENT_PENALTIES = {
    "Broken Streetlight": 300,
    "Deserted Alley": 350,
    "Harassment/Unsafe Crowd": 450,
    "Suspicious Activity": 400
};
function getDistanceFromIncidentToEdge(incident, edge, graph) {
    const start = graph.nodes[edge.from];
    const end = graph.nodes[edge.to];

    if (!start || !end) {
        throw new Error("Edge references an unknown node");
    }

    const R = 6371000; // Earth's radius in metres

    // Use the incident as our local coordinate origin
    const lat0 = incident.lat * Math.PI / 180;

    // Convert latitude/longitude differences into metres
    const toXY = (lat, lng) => ({
        x: (lng - incident.lng) * Math.PI / 180 *
            R * Math.cos(lat0),
        y: (lat - incident.lat) * Math.PI / 180 * R
    });

    const A = toXY(start.lat, start.lng);
    const B = toXY(end.lat, end.lng);

    // Vector representing the road segment
    const dx = B.x - A.x;
    const dy = B.y - A.y;

    // Find the closest point on the segment
    const lengthSquared = dx * dx + dy * dy;

    const t = lengthSquared === 0
        ? 0
        : Math.max(0, Math.min(
            1,
            -(A.x * dx + A.y * dy) / lengthSquared
        ));

    const closestX = A.x + t * dx;
    const closestY = A.y + t * dy;

    // Distance from incident to closest point
    return Math.sqrt(
        closestX * closestX + closestY * closestY
    );
}

export function calculateEdgeSafetyCost(
    edge,
    weights,
    userIncidents = [],
    graph
) {
    const {
        distance,
        isLit,
        hasOpenShop,
        hasPharmacy,
        baseCrimeScore
    } = edge;

    // 1. Darkness penalty
    const darknessPenalty = isLit ? 0 : 1;

    // 2. Normalize crime score from 1–9 to 0–1
    const incidentPenalty = (baseCrimeScore - 1) / 8;

    // 3. Safe amenity bonus
    let safeAmenityBonus = 0;

    if (hasOpenShop) safeAmenityBonus += 0.5;
    if (hasPharmacy) safeAmenityBonus += 0.5;

    // 4. User-reported incident penalty
    // 4. Geographic incident penalty
const nearbyIncidents = userIncidents.filter(incident => {
    const distance = getDistanceFromIncidentToEdge(
        incident,
        edge,
        graph
    );

    return distance <= 100;
});


const reportedIncidentPenalty = nearbyIncidents.reduce(
    (total, incident) => {
        const penalty =
            INCIDENT_PENALTIES[incident.type] ?? 250;

        return total + penalty;
    },
    0
);

    // 5. Calculate final cost
    const alpha = weights?.alpha ?? 0;
    const beta = weights?.beta ?? 0;
    const gamma = weights?.gamma ?? 25;

    const cost =
        distance +
        alpha * darknessPenalty +
        beta * incidentPenalty +
        reportedIncidentPenalty -
        gamma * safeAmenityBonus;

    // Ensure positive edge cost
    return Math.max(distance * 0.5, cost);
}
