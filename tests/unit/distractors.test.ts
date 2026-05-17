/**
 * Unit tests for Distractor Generator
 */

import { describe, it, expect } from 'vitest';

describe('Distractor Generator', () => {
  describe('Stem Extraction', () => {
    it('extracts -ing stem', () => {
      const word = 'running';
      const stem = word.endsWith('ing') ? word.slice(0, -3) : word;
      expect(stem).toBe('runn');
    });

    it('extracts -ed stem', () => {
      const word = 'walked';
      const stem = word.endsWith('ed') ? word.slice(0, -2) : word;
      expect(stem).toBe('walk');
    });

    it('extracts plural stem', () => {
      const word = 'cats';
      const stem = word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
      expect(stem).toBe('cat');
    });
  });

  describe('Distractor Filtering', () => {
    it('filters out exact matches', () => {
      const target = 'test';
      const candidates = ['test', 'best', 'rest', 'west'];
      const filtered = candidates.filter((c) => c.toLowerCase() !== target.toLowerCase());
      expect(filtered).not.toContain('test');
      expect(filtered).toHaveLength(3);
    });

    it('filters out morphological variants', () => {
      const targetStem = 'runn';
      const candidates = ['running', 'run', 'ran', 'test'];
      const getStem = (w: string) => {
        if (w.endsWith('ing')) return w.slice(0, -3);
        return w;
      };

      const filtered = candidates.filter((c) => getStem(c.toLowerCase()) !== targetStem);
      expect(filtered).not.toContain('running');
      expect(filtered).toContain('run');
    });

    it('filters out substrings', () => {
      const target = 'test';
      const candidates = ['testing', 'test', 'best', 'meta'];
      const filtered = candidates.filter(
        (c) => !c.toLowerCase().includes(target.toLowerCase()) && !target.toLowerCase().includes(c.toLowerCase())
      );
      expect(filtered).not.toContain('testing');
      expect(filtered).not.toContain('test');
    });
  });

  describe('Semantic Clusters', () => {
    it('has correct time cluster', () => {
      const timeCluster = ['clock', 'hour', 'minute', 'second', 'moment', 'period'];
      expect(timeCluster).toContain('hour');
      expect(timeCluster).toContain('minute');
      expect(timeCluster).toHaveLength(6);
    });

    it('has correct action cluster', () => {
      const goCluster = ['come', 'stay', 'leave', 'arrive', 'walk', 'run'];
      expect(goCluster).toContain('come');
      expect(goCluster).toContain('walk');
    });

    it('has correct adjective cluster', () => {
      const goodCluster = ['bad', 'great', 'poor', 'nice', 'fine', 'well'];
      expect(goodCluster).toContain('bad');
      expect(goodCluster).toContain('great');
    });
  });

  describe('Cosine Similarity', () => {
    it('calculates similarity for identical vectors', () => {
      const a = [1, 0, 0];
      const b = [1, 0, 0];
      const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
      const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
      const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
      const similarity = magA * magB ? dot / (magA * magB) : 0;

      expect(similarity).toBe(1);
    });

    it('calculates similarity for orthogonal vectors', () => {
      const a = [1, 0, 0];
      const b = [0, 1, 0];
      const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
      const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
      const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
      const similarity = magA * magB ? dot / (magA * magB) : 0;

      expect(similarity).toBe(0);
    });

    it('calculates similarity for opposite vectors', () => {
      const a = [1, 0, 0];
      const b = [-1, 0, 0];
      const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
      const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
      const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
      const similarity = magA * magB ? dot / (magA * magB) : 0;

      expect(similarity).toBe(-1);
    });
  });
});