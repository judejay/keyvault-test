import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass, NgIf } from '@angular/common';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, NgIf, NgClass],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly http = inject(HttpClient);

  vaultName = '';
  secretName = '';
  secretValue = '';
  isSubmitting = false;
  isDiagnosingAuth = false;
  statusMessage = '';
  statusType: 'success' | 'error' | '' = '';
  authMessage = '';
  authType: 'success' | 'error' | '' = '';

  async checkAzureAuth(): Promise<void> {
    this.authMessage = '';
    this.authType = '';
    this.isDiagnosingAuth = true;

    try {
      const response = await firstValueFrom(this.http.get<{
        message: string;
        expiresOnTimestamp?: number | null;
      }>('/api/auth/diagnose'));

      this.authType = 'success';
      if (response?.expiresOnTimestamp) {
        const expiry = new Date(response.expiresOnTimestamp).toLocaleString();
        this.authMessage = `${response.message} Token expires: ${expiry}`;
      } else {
        this.authMessage = response?.message ?? 'Azure authentication check passed.';
      }
    } catch (error: unknown) {
      this.authType = 'error';
      const apiMessage = typeof error === 'object' && error !== null && 'error' in error
        ? (error as { error?: { message?: string } }).error?.message
        : undefined;
      this.authMessage = apiMessage ?? 'Azure authentication check failed.';
    } finally {
      this.isDiagnosingAuth = false;
    }
  }

  async updateSecret(): Promise<void> {
    this.statusMessage = '';
    this.statusType = '';

    if (!this.vaultName.trim() || !this.secretName.trim() || !this.secretValue.trim()) {
      this.statusType = 'error';
      this.statusMessage = 'Vault name, secret name, and secret value are all required.';
      return;
    }

    this.isSubmitting = true;

    try {
      const response = await firstValueFrom(this.http.post<{ message: string }>('/api/secrets/update', {
        vaultName: this.vaultName.trim(),
        secretName: this.secretName.trim(),
        secretValue: this.secretValue
      }));

      this.statusType = 'success';
      this.statusMessage = response?.message ?? 'Secret updated successfully.';
      this.secretValue = '';
    } catch (error: unknown) {
      this.statusType = 'error';
      const apiMessage = typeof error === 'object' && error !== null && 'error' in error
        ? (error as { error?: { message?: string } }).error?.message
        : undefined;
      this.statusMessage = apiMessage ?? 'Failed to update the secret. Check API logs for details.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
