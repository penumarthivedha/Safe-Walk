
import { MinHeap } from "./minHeap.js";
import { calculateEdgeSafetyCost } from "./safetyScore.js";

// Build adjacency list
function buildAdjacencyList(graph) {
    const adjacency = {};

    for (const nodeId in graph.nodes) {
        adjacency[nodeId] = [];
    }

    for (const edge of graph.edges) {
        adjacency[edge.from].push({
            nodeId: edge.to,
            edge
        });

        adjacency[edge.to].push({
            nodeId: edge.from,
            edge
        });
    }

    return adjacency;
}

// Dijkstra's algorithm
function runDijkstra(graph, startNodeId, endNodeId, edgeCost) {
    const adjacency = buildAdjacencyList(graph);

    const distances = {};
    const parents = {};
    const parentEdges = {};
    for (const nodeId in graph.nodes) {
        distances[nodeId] = Infinity;
    }

    distances[startNodeId] = 0;

    const heap = new MinHeap();
    heap.push({ nodeId: startNodeId, cost: 0 });

    while (!heap.isEmpty()) {
        const current = heap.pop();

        const currentNode = current.nodeId;
        const currentCost = current.cost;

        if (currentCost > distances[currentNode]) continue;

        if (currentNode === endNodeId) break;

        for (const neighbor of adjacency[currentNode]) {
            const nextNode = neighbor.nodeId;
            const weight = edgeCost(neighbor.edge);

            const newCost = currentCost + weight;

            if (newCost < distances[nextNode]) {
                distances[nextNode] = newCost;
                parents[nextNode] = currentNode;
                parentEdges[nextNode] = neighbor.edge;

                heap.push({
                    nodeId: nextNode,
                    cost: newCost
                });
            }
        }
    }

    if (distances[endNodeId] === Infinity) return null;

    // Reconstruct path
   
    // Reconstruct path
    const path = [];
    const routeEdges = [];

    let current = endNodeId;

    while (current !== startNodeId) {
        path.push(current);

        routeEdges.push(parentEdges[current]);

        current = parents[current];
    }

    path.push(startNodeId);

    path.reverse();
    routeEdges.reverse();

    // Calculate actual distance
    const totalDistanceMeters = routeEdges.reduce(
        (total, edge) => total + edge.distance,
        0
    );
    // Estimated walking time (80 metres per minute)
    const estimatedMinutes = totalDistanceMeters / 80;

   // Count lit road segments
   const litSegmentsCount = routeEdges.filter(
      edge => edge.isLit
    ).length;

  // Count safe amenities
   const safeAmenitiesCount = routeEdges.filter(
      edge => edge.hasOpenShop || edge.hasPharmacy
    ).length;
      // Calculate prototype safety percentage
    const safetyPercentage = routeEdges.length === 0
    ? 100
    : routeEdges.reduce((total, edge) => {
        const lightingScore = edge.isLit ? 100 : 0;

        const crimeScore =
            ((9 - edge.baseCrimeScore) / 8) * 100;

        const amenityScore =
            ((edge.hasOpenShop ? 1 : 0) +
             (edge.hasPharmacy ? 1 : 0)) * 50;

        return total +
            (0.4 * lightingScore +
             0.4 * crimeScore +
             0.2 * amenityScore);
    }, 0) / routeEdges.length;
    // Get coordinates
    const coordinates = path.map(nodeId => [
        graph.nodes[nodeId].lat,
        graph.nodes[nodeId].lng
    ]);

    return {
    nodeIds: path,
    coordinates,
    totalCost: distances[endNodeId],
    totalDistanceMeters,
    estimatedMinutes,
    litSegmentsCount,
    safeAmenitiesCount,
    safetyPercentage
   };

}

function dominates(labelA, labelB) {
    return (
        labelA.distance <= labelB.distance &&
        labelA.safetyCost <= labelB.safetyCost &&
        (
            labelA.distance < labelB.distance ||
            labelA.safetyCost < labelB.safetyCost
        )
    );
}

function runConstrainedDijkstra(
    graph,
    startNodeId,
    endNodeId,
    weights,
    userIncidents,
    maxDistance
) {
    const adjacency = buildAdjacencyList(graph);

    const heap = new MinHeap();

    const labels = [];
    const labelsAtNode = {};

    let labelId = 0;

    const startLabel = {
        id: labelId++,
        nodeId: startNodeId,
        distance: 0,
        safetyCost: 0,
        parent: null,
        edge: null,
        active: true
    };

    labels.push(startLabel);
    labelsAtNode[startNodeId] = [startLabel];

    heap.push({
        nodeId: startNodeId,
        cost: 0,
        label: startLabel
    });

    
while (!heap.isEmpty()) {
    const current = heap.pop();
    const currentLabel = current.label;

    // Skip labels that were discarded
    if (!currentLabel.active) continue;

    const currentNode = currentLabel.nodeId;

    for (const neighbor of adjacency[currentNode]) {
        const edge = neighbor.edge;
        const nextNode = neighbor.nodeId;

        const newDistance =
            currentLabel.distance + edge.distance;

        // Reject paths exceeding the detour limit
        if (newDistance > maxDistance) continue;

        const edgeSafetyCost =
        calculateEdgeSafetyCost(edge, weights, userIncidents, graph);

        const newSafetyCost =
            currentLabel.safetyCost + edgeSafetyCost;

        const newLabel = {
            id: labelId++,
            nodeId: nextNode,
            distance: newDistance,
            safetyCost: newSafetyCost,
            parent: currentLabel,
            edge,
            active: true
        };

        if (!labelsAtNode[nextNode]) {
            labelsAtNode[nextNode] = [];
        }

        const existingLabels = labelsAtNode[nextNode];

        // Check whether an existing label dominates this one
        const isDominated = existingLabels.some(label =>
            label.active && dominates(label, newLabel)
        );

        if (isDominated) continue;

        // Remove labels dominated by the new label
        for (const label of existingLabels) {
            if (label.active && dominates(newLabel, label)) {
                label.active = false;
            }
        }

        existingLabels.push(newLabel);
        labels.push(newLabel);

        heap.push({
            nodeId: nextNode,
            cost: newSafetyCost,
            label: newLabel
        });
      }
   }
   
// Get all valid labels reaching the destination
   const destinationLabels = (labelsAtNode[endNodeId] || [])
    .filter(label => label.active);

// No feasible route found
   if (destinationLabels.length === 0) {
    return null;
   }

// Select the label with minimum safety cost
  let bestLabel = destinationLabels[0];

for (const label of destinationLabels) {
    if (label.safetyCost < bestLabel.safetyCost) {
        bestLabel = label;
    }
}

const path = [];
const routeEdges = [];

let current = bestLabel;

while (current !== null) {
    path.push(current.nodeId);

    if (current.edge !== null) {
        routeEdges.push(current.edge);
    }

    current = current.parent;
}

path.reverse();
routeEdges.reverse();

const coordinates = path.map(nodeId => [
    graph.nodes[nodeId].lat,
    graph.nodes[nodeId].lng
]);

return {
    nodeIds: path,
    coordinates,
    totalCost: bestLabel.safetyCost,
    totalDistanceMeters: bestLabel.distance,
    routeEdges
};


}


export function computeSafeWalkRoutes(
    graph,
    startNodeId,
    endNodeId,
    weights,
    userIncidents = []
) {
    // 0. Handle identical start and destination nodes
    if (startNodeId === endNodeId) {
        const node = graph?.nodes?.[startNodeId];
        if (!node) {
            return {
                fastestRoute: null,
                safestRoute: null,
                status: "No route available"
            };
        }

        const coordinates = [[node.lat, node.lng]];
        const baseZeroRoute = {
            nodeIds: [startNodeId],
            coordinates,
            totalCost: 0,
            totalDistanceMeters: 0,
            estimatedMinutes: 0,
            litSegmentsCount: 0,
            safeAmenitiesCount: 0,
            safetyPercentage: 100
        };

        return {
            fastestRoute: { ...baseZeroRoute },
            safestRoute: {
                ...baseZeroRoute,
                routeEdges: []
            },
            comparison: {
                distanceDifference: 0,
                distanceDifferencePercentage: 0,
                safetyDifference: 0
            },
            maxDistance: 0,
            status: "Same start and destination"
        };
    }

    // 1. Find the shortest-distance route
    const fastestRoute = runDijkstra(
        graph,
        startNodeId,
        endNodeId,
        edge => edge.distance
    );

    if (!fastestRoute) {
        return {
            fastestRoute: null,
            safestRoute: null,
            status: "No route available"
        };
    }

    // 2. Set maximum detour to 30%
    const MAX_DETOUR_PERCENT = 0.30;

    const maxDistance =
        fastestRoute.totalDistanceMeters *
        (1 + MAX_DETOUR_PERCENT);

    // 3. Find safest route within the distance limit
    let safestRoute = runConstrainedDijkstra(
        graph,
        startNodeId,
        endNodeId,
        weights,
        userIncidents,
        maxDistance
    );

    let status = "Safe alternative found";

if (
    safestRoute &&
    safestRoute.nodeIds.join("->") ===
    fastestRoute.nodeIds.join("->")
) {
    status = "No higher-safety alternative within detour limit";
}

    // 4. Fallback if no feasible alternative exists
    if (!safestRoute) {
        safestRoute = {
            ...fastestRoute,
            status: "No higher-safety alternative within detour limit"
        };

        status = "Shortest route used as fallback";
    } else {
        const edges = safestRoute.routeEdges;

        safestRoute.estimatedMinutes =
            safestRoute.totalDistanceMeters / 80;

        safestRoute.litSegmentsCount =
            edges.filter(edge => edge.isLit).length;

        safestRoute.safeAmenitiesCount =
            edges.filter(edge =>
                edge.hasOpenShop || edge.hasPharmacy
            ).length;

        safestRoute.safetyPercentage =
            edges.length === 0 ? 100 :
            edges.reduce((total, edge) => {
                const lightingScore = edge.isLit ? 100 : 0;
                const crimeScore =
                    ((9 - edge.baseCrimeScore) / 8) * 100;

                const amenityScore =
                    ((edge.hasOpenShop ? 1 : 0) +
                     (edge.hasPharmacy ? 1 : 0)) * 50;

                return total +
                    0.4 * lightingScore +
                    0.4 * crimeScore +
                    0.2 * amenityScore;
            }, 0) / edges.length;
    }

    return {
    fastestRoute,
    safestRoute,
    comparison: {
        distanceDifference:
            safestRoute.totalDistanceMeters -
            fastestRoute.totalDistanceMeters,

        distanceDifferencePercentage:
            fastestRoute.totalDistanceMeters === 0
                ? 0
                : ((safestRoute.totalDistanceMeters -
                    fastestRoute.totalDistanceMeters) /
                    fastestRoute.totalDistanceMeters) * 100,

        safetyDifference:
            safestRoute.safetyPercentage -
            fastestRoute.safetyPercentage
    },
    maxDistance,
    status
  };
}
