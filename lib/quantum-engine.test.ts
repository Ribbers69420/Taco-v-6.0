import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeVector,
  textToQuantumState,
  vectorToBlochCoords,
  QuantumSystem,
  EntanglementProtocol,
  QuantumCognitiveState,
  runLocalHighThinking,
} from './quantum-engine.ts';

test('normalizeVector produces unit-norm 8D state vectors', () => {
  const vec = normalizeVector([1, 2, 3, 4, 5, 6, 7, 8]);
  const sumSq = vec.reduce((acc, v) => acc + v * v, 0);
  assert.ok(Math.abs(sumSq - 1.0) < 1e-9);
});

test('textToQuantumState is deterministic and normalized', () => {
  const s1 = textToQuantumState('Explain quantum entanglement');
  const s2 = textToQuantumState('Explain quantum entanglement');
  assert.deepEqual(s1.vector, s2.vector);
  const norm = s1.vector.reduce((acc, v) => acc + v * v, 0);
  assert.ok(Math.abs(norm - 1.0) < 1e-9);
  assert.equal(s1.vector.length, 8);
});

test('vectorToBlochCoords maps 8D state onto unit Bloch sphere', () => {
  const { vector, phases } = textToQuantumState('Bloch test state');
  const coords = vectorToBlochCoords(vector, phases);
  const radiusSq = coords.x * coords.x + coords.y * coords.y + coords.z * coords.z;
  assert.ok(Math.abs(radiusSq - 1.0) < 1e-9);
});

test('EntanglementProtocol establishes, transmits patterns, and dissolves cleanly', () => {
  const sysA = new QuantumSystem('A');
  const sysB = new QuantumSystem('B');
  const protocol = new EntanglementProtocol();

  const ent = protocol.establishEntanglement(sysA, sysB);
  assert.equal(ent.status, 'Established');
  assert.equal(ent.channels.length, 4);
  assert.equal(sysA.state, 'active');
  assert.equal(sysB.state, 'active');

  const tx = protocol.transmitPattern(
    { type: 'phi_harmonic_pattern', complexity: 0.72, dimensionality: 5 },
    'A_to_B'
  );
  assert.equal(tx.success, true);
  assert.equal(tx.pattern.type, 'phi_harmonic_pattern');

  const dissolved = protocol.dissolveEntanglement();
  assert.ok(dissolved !== null);
  assert.equal(protocol.activeEntanglement, null);
});

test('QuantumCognitiveState initializes prompt, context, response and applies Phi layers', () => {
  const qcs = new QuantumCognitiveState();
  qcs.initializePrompt('What is consciousness in Hilbert space?');
  assert.ok(qcs.prompt !== null);

  qcs.addContext('Phi-harmonic 5D manifold context');
  assert.ok(qcs.context !== null);
  assert.ok(qcs.entanglementMatrix['prompt-context'] > 0);

  qcs.initializeResponse();
  assert.ok(qcs.response !== null);

  const metricsBefore = qcs.getMetrics();
  assert.ok(metricsBefore.entanglementEntropy > 0);
  assert.ok(metricsBefore.overallCoherence <= 1.0);
  assert.ok(metricsBefore.fidelityIdeal > 0.5);

  qcs.applyPhiLayer({
    id: 1,
    type: 'collapse',
    target: 'response',
    strength: 0.8,
    description: 'Collapse response state',
  });
  const metricsAfter = qcs.getMetrics();
  assert.ok(metricsAfter.maxConfidence >= metricsBefore.maxConfidence);

  const highThinking = runLocalHighThinking(
    qcs.prompt!.text,
    qcs.context!.text,
    metricsAfter,
    qcs.response!.vector
  );
  assert.equal(highThinking.thinkingSteps.length, 4);
  assert.ok(highThinking.synthesis.includes('Primary Eigenstate Resolution'));
});
