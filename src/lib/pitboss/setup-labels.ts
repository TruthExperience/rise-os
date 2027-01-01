// src/lib/pitboss/setup-labels.ts
//
// In-game setup parameter names shared by the setup generator and the
// feedback adjustment table. Keys not overridden are title-cased from their
// param_key (front_wing_aero -> Front Wing Aero).

const SETUP_PARAM_LABEL_OVERRIDES: Record<string, string> = {
  diff_adjustment_on_throttle: 'Differential Adjustment On Throttle',
  diff_adjustment_off_throttle: 'Differential Adjustment Off Throttle',
  front_arb: 'Front Anti-Roll Bar',
  rear_arb: 'Rear Anti-Roll Bar',
  front_toe_out: 'Front Toe-Out',
  rear_toe_in: 'Rear Toe-In',
}

export function setupParamLabel(key: string): string {
  return (
    SETUP_PARAM_LABEL_OVERRIDES[key] ??
    key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  )
}

// Parc fermé: the sliders that may still change, in words. Shared by the setup
// page, the generator route and the feedback route so the three messages stay
// the same. The rule itself lives in PARC_FERME_ALLOWED_PARAMS (setup-engine).
export const PARC_FERME_ALLOWED_TEXT =
  'front wing aero, on/off-throttle differential, front brake bias and the four tyre pressures';

// ---------------------------------------------------------------------------
// What each param does to the car
// ---------------------------------------------------------------------------
//
// The feedback model turns a driver's complaint into deltas, and a delta only
// helps if it moves the car the way the driver asked. Handed a bare list of
// param keys, the first version answered "it lacks straight-line speed" with
// +5 rear wing aero — more drag, the exact opposite. Each entry says what
// moving the param UP does (moving it down is the reverse); a key that isn't
// listed here gets the generic fallback below, which is honest about not
// knowing instead of guessing a direction. Sent to the model as
// CONTEXT.param_effects; it does not constrain the engine, which already
// clamps every value to its legal range.

const SETUP_PARAM_EFFECTS: Record<string, string> = {
  front_wing_aero:
    'up = more front downforce: sharper turn-in, more drag, lower straight-line speed',
  rear_wing_aero:
    'up = more rear downforce: more stable rear, more drag, lower straight-line speed',
  front_arb:
    'up = stiffer front roll bar: less front grip and more understeer at turn-in, less front tyre wear',
  rear_arb:
    'up = stiffer rear roll bar: less rear grip, more rotation/oversteer, less rear tyre wear',
  front_ride_height:
    'up = higher front: less front floor downforce, more drag, safer over bumps; down = more front downforce and grip, more risk of bottoming',
  rear_ride_height:
    'up = higher rear: less rear floor downforce, more drag, safer over bumps; down = more rear downforce and grip, more risk of bottoming',
  front_suspension:
    'up = softer front springs: more front grip over bumps and kerbs, slower turn-in response; down = sharper response, less grip on kerbs',
  rear_suspension:
    'up = softer rear springs: more rear traction over bumps and kerbs, slower rear response; down = sharper response, less traction on kerbs',
  brake_pressure:
    'up = harder braking, easier lock-up; down = softer braking, harder to lock but longer stops',
  front_brake_bias:
    'up = more braking to the front: more stable under braking, more front lock-up; down = more rear braking and rotation, less stability',
  diff_adjustment_on_throttle:
    'up = more locked on power: more traction on corner exit, more understeer on exit; down = more rotation on exit, less traction',
  diff_adjustment_off_throttle:
    'up = more locked off power: more stability on entry, less rotation; down = more rotation on entry, less stability',
  front_camber:
    'up (less negative) = less front cornering grip, better straight-line grip; down (more negative) = more front cornering grip, more inner tyre temperature',
  rear_camber:
    'up (less negative) = less rear cornering grip, better straight-line traction; down (more negative) = more rear cornering grip, more inner tyre temperature and wear',
  front_toe_out:
    'up = more front toe-out: sharper initial turn-in, more front tyre wear, less straight-line stability; down = more straight-line stability, lazier turn-in',
  rear_toe_in:
    'up = more rear toe-in: more rear straight-line stability, more rear tyre wear, less rotation; down = more rotation, less stability',
  front_left_tyre_pressure:
    'up = smaller front contact patch: less front grip but less rolling drag; down = more front grip, more drag and heat',
  front_right_tyre_pressure:
    'up = smaller front contact patch: less front grip but less rolling drag; down = more front grip, more drag and heat',
  rear_left_tyre_pressure:
    'up = smaller rear contact patch: less rear grip but less rolling drag; down = more rear grip, more drag and heat',
  rear_right_tyre_pressure:
    'up = smaller rear contact patch: less rear grip but less rolling drag; down = more rear grip, more drag and heat',
  engine_braking:
    'up = stronger engine braking: more rear stability and deceleration on entry; down = less engine braking, more rotation',
};

export const SETUP_PARAM_KEYS = Object.keys(SETUP_PARAM_EFFECTS);

export function setupParamEffect(key: string): string {
  return (
    SETUP_PARAM_EFFECTS[key] ??
    'no documented effect; only move it when the feedback names it directly'
  )
}
