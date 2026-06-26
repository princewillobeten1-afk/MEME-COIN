"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAblyRest = getAblyRest;
const ably_1 = __importDefault(require("ably"));
let restClient = null;
function getAblyRest() {
    if (restClient)
        return restClient;
    const key = process.env.ABLY_API_KEY || '';
    restClient = new ably_1.default.Rest({ key });
    return restClient;
}
