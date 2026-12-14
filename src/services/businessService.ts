import { BusinessProfile } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialBusiness } from '../data/mockData';

const COLLECTION = 'business_profile';

export class BusinessService {
  public getProfile(): BusinessProfile {
    return storageAdapter.getItem<BusinessProfile>(COLLECTION, initialBusiness);
  }

  public updateProfile(updates: Partial<BusinessProfile>): BusinessProfile {
    const current = this.getProfile();
    const updated: BusinessProfile = {
      ...current,
      ...updates,
    };
    storageAdapter.setItem(COLLECTION, updated);
    return updated;
  }

  public saveStamp(stampBase64: string): BusinessProfile {
    return this.updateProfile({
      stampUrl: stampBase64,
      showStampByDefault: true,
    });
  }

  public removeStamp(): BusinessProfile {
    return this.updateProfile({
      stampUrl: undefined,
    });
  }

  public saveSignature(signatureBase64: string): BusinessProfile {
    return this.updateProfile({
      signatureUrl: signatureBase64,
      showSignatureByDefault: true,
    });
  }

  public removeSignature(): BusinessProfile {
    return this.updateProfile({
      signatureUrl: undefined,
    });
  }

  public saveLogo(logoBase64: string): BusinessProfile {
    return this.updateProfile({
      logoUrl: logoBase64,
    });
  }

  public removeLogo(): BusinessProfile {
    return this.updateProfile({
      logoUrl: undefined,
    });
  }
}

export const businessService = new BusinessService();
