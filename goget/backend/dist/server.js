"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const env_1 = require("@config/env");
const errorHandler_1 = require("@middleware/errorHandler");
const routes_1 = __importDefault(require("@modules/auth/routes"));
const routes_2 = __importDefault(require("@modules/users/routes"));
const routes_3 = __importDefault(require("@modules/vendors/routes"));
const routes_4 = __importDefault(require("@modules/products/routes"));
const routes_5 = __importDefault(require("@modules/orders/routes"));
const routes_6 = __importDefault(require("@modules/wallet/routes"));
const routes_7 = __importDefault(require("@modules/airtime/routes"));
const health_1 = __importDefault(require("@modules/common/health"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: env_1.env.CORS_ORIGIN === '*' ? true : env_1.env.CORS_ORIGIN, credentials: true }));
app.use((0, helmet_1.default)());
app.use(express_1.default.json({ limit: '1mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)('dev'));
app.get('/', (_req, res) => res.json({ name: 'GoGet API', version: '0.1.0' }));
app.use('/api/auth', routes_1.default);
app.use('/api/users', routes_2.default);
app.use('/api/vendors', routes_3.default);
app.use('/api/products', routes_4.default);
app.use('/api/orders', routes_5.default);
app.use('/api/wallet', routes_6.default);
app.use('/api/airtime', routes_7.default);
app.use('/api', health_1.default);
const swaggerSpec = (0, swagger_jsdoc_1.default)({
    definition: {
        openapi: '3.0.0',
        info: { title: 'GoGet API', version: '0.1.0' },
        servers: [{ url: 'http://localhost:' + env_1.env.PORT }],
    },
    apis: [],
});
app.use('/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerSpec));
app.use(errorHandler_1.errorHandler);
app.listen(Number(env_1.env.PORT), () => {
    // eslint-disable-next-line no-console
    console.log(`GoGet API running on http://localhost:${env_1.env.PORT}`);
});
