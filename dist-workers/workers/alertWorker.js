"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const ably_1 = __importDefault(require("ably"));
const supabase_js_1 = require("@supabase/supabase-js");
const ablyClient_1 = require("../lib/ablyClient");
const alertEngine_1 = require("../lib/alertEngine");
// Load .env.local into process.env when running standalone
try {
    const env = fs_1.default.readFileSync('.env.local', 'utf8');
    env.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)$/);
        if (m) {
            const k = m[1].trim();
            let v = m[2].trim();
            if (v.startsWith('"') && v.endsWith('"'))
                v = v.slice(1, -1);
            if (!process.env[k])
                process.env[k] = v;
        }
    });
}
catch (e) {
    // ignore if file not present
}
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
const ablyClient = new ably_1.default.Realtime({ key: process.env.ABLY_API_KEY || '' });
const ablyRest = (0, ablyClient_1.getAblyRest)();
async function loadActiveAlerts() {
    const { data, error } = await supabase.from('alerts').select('*').eq('is_active', true);
    if (error) {
        if (error.code === 'PGRST205') {
            console.error('Supabase alert schema not found. Run `npm run init-db` with SUPABASE_DB_URL set to initialize the schema.');
        }
        else {
            console.error('Failed to load alerts', error);
        }
        return [];
    }
    return data ?? [];
}
async function initAlertWorker() {
    const channel = ablyClient.channels.get('memes:events');
    const alerts = await loadActiveAlerts();
    console.log(`Loaded ${alerts.length} active alerts`);
    channel.subscribe(async (message) => {
        const event = message.data;
        if (!event)
            return;
        const activeAlerts = await loadActiveAlerts();
        for (const alert of activeAlerts) {
            if ((0, alertEngine_1.evaluateAlertCondition)(alert, event)) {
                console.log(`Alert triggered: ${alert.name}`);
                await supabase.from('alert_logs').insert([
                    {
                        alert_id: alert.id,
                        event_signature: event.signature,
                        payload: event,
                        created_at: new Date().toISOString()
                    }
                ]);
                await ablyRest.channels.get('memes:alerts').publish('alert', {
                    alertId: alert.id,
                    name: alert.name,
                    eventSignature: event.signature,
                    details: alert.condition
                });
            }
        }
    });
}
initAlertWorker().catch((error) => {
    console.error('Alert worker failed to start', error);
});
