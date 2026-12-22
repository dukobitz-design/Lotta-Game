'use strict';
/* ================= Boote und Hubschrauber (Seitenansicht, vorne rechts) ================= */
const BOATS = { segel: veh('Segelboot', 'boat-sail'), motor: veh('Motorboot', 'boat-motor'), ente: veh('Entenboot', 'boat-duck'), pirat: veh('Piratenschiff', 'boat-pirate') };
/* Der Rotor wird im Spiel extra gezeichnet (o.noRotor) */
const HELIS = { klein: veh('Kleiner Hubschrauber', 'heli-small'), rettung: veh('Rettungshubschrauber', 'heli-rescue'), doppel: veh('Großer Hubschrauber', 'heli-big'), libelle: veh('Libellen-Hubschrauber', 'heli-dragonfly') };
