import React, { useMemo, useState } from 'react';
import snapshotJson from '../lib/data/raw-snapshot.json';

const rawSnapshot = snapshotJson.funil_ga4;

export const useFunnel = () => {
  return { rawSnapshot };
};
