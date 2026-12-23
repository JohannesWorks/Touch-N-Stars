import apiService from '@/services/apiService';
import { wait } from '@/utils/utils';

const SETTLE_MS = 800;
const ATTEMPTS = 3;

/**
 * Sets the binning of the camera ("2x2") and makes sure it got there. With INDI cameras on PINS the
 * first call changes one axis only and 1x1 becomes 1x2, although it answers "Binning set"; the
 * same call once more completes it.
 * @returns the backend's answer, that of the first call that was refused
 */
export async function setCameraBinning(mode) {
  let response;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    response = await apiService.setBinningMode(mode);
    if (response?.Success === false) return response;
    await wait(SETTLE_MS);
    const info = (await apiService.cameraAction('info'))?.Response;
    // Without a reading there is nothing to repeat for
    if (!info?.BinX || `${info.BinX}x${info.BinY}` === mode) return response;
  }
  console.warn(`[setCameraBinning] The camera did not take ${mode}`);
  return response;
}
