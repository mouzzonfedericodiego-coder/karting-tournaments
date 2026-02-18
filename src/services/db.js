import { supabase } from "./supabaseClient";

export async function getTournaments() {
  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createTournament(payload) {
  const { data, error } = await supabase.from("tournaments").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function getTournamentDetail(tournamentId) {
  const { data: t, error: e1 } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", tournamentId)
    .single();
  if (e1) throw e1;

  const { data: races, error: e2 } = await supabase
    .from("races")
    .select("*")
    .eq("tournament_id", tournamentId)
    .order("race_index", { ascending: true });
  if (e2) throw e2;

  const { data: drivers, error: e3 } = await supabase
    .from("tournament_drivers")
    .select("driver_id, drivers(id, display_name, nickname)")
    .eq("tournament_id", tournamentId);
  if (e3) throw e3;

  return { tournament: t, races, drivers: drivers.map((x) => x.drivers) };
}

export async function createRace(tournamentId, name, raceIndex) {
  const { data, error } = await supabase
    .from("races")
    .insert({ tournament_id: tournamentId, name, race_index: raceIndex })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function upsertLap({ race_id, driver_id, lap_number, time_ms }) {
  const { data, error } = await supabase
    .from("laps")
    .upsert({ race_id, driver_id, lap_number, time_ms }, { onConflict: "race_id,driver_id,lap_number" })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function upsertResult({ race_id, driver_id, penalty_ms = 0, notes = null }) {
  const { data, error } = await supabase
    .from("results")
    .upsert({ race_id, driver_id, penalty_ms, notes }, { onConflict: "race_id,driver_id" })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function getRaceData(raceId) {
  const { data: race, error: e0 } = await supabase.from("races").select("*").eq("id", raceId).single();
  if (e0) throw e0;

  const { data: laps, error: e1 } = await supabase
    .from("laps")
    .select("race_id, driver_id, lap_number, time_ms, drivers(id, display_name)")
    .eq("race_id", raceId);
  if (e1) throw e1;

  const { data: results, error: e2 } = await supabase
    .from("results")
    .select("race_id, driver_id, position, best_lap_ms, total_time_ms, penalty_ms, points, drivers(id, display_name)")
    .eq("race_id", raceId);
  if (e2) throw e2;

  return { race, laps, results };
}
