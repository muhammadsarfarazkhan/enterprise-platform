import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
  },
  scenarios: {
    smoke_load: {
      executor: 'ramping-vus',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 25 },
        { duration: '30s', target: 0 },
      ],
    },
  },
};

const API_URL = __ENV.API_URL || 'http://localhost:4000/api/v1';

export default function () {
  const live = http.get(`${API_URL}/health/live`);
  check(live, { 'live ok': (r) => r.status === 200 });

  const ready = http.get(`${API_URL}/health/ready`);
  check(ready, { 'ready ok': (r) => r.status === 200 });

  sleep(1);
}
