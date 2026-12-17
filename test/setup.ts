import { cleanup } from '@testing-library/react';

// Testing Library only cleans up by itself when it can see a global afterEach
// at import time; register it here so every test starts from an empty body.
afterEach(cleanup);
