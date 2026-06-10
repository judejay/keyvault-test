import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should initialize with empty form fields', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.vaultName).toBe('');
    expect(app.secretName).toBe('');
    expect(app.secretValue).toBe('');
  });

  it('should render page heading', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Update Azure Key Vault Secret');
  });

  it('should set authMessage on successful auth diagnosis', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    const promise = app.checkAzureAuth();

    const req = httpMock.expectOne('/api/auth/diagnose');
    expect(req.request.method).toBe('GET');
    req.flush({
      message: 'Azure authentication check passed.',
      expiresOnTimestamp: Date.now() + 60_000,
    });

    await promise;

    expect(app.authType).toBe('success');
    expect(app.authMessage).toContain('Azure authentication check passed.');
  });

  it('should set authMessage to API error on failed auth diagnosis', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    const promise = app.checkAzureAuth();

    const req = httpMock.expectOne('/api/auth/diagnose');
    expect(req.request.method).toBe('GET');
    req.flush(
      { message: 'ChainedTokenCredential authentication failed.' },
      { status: 500, statusText: 'Server Error' }
    );

    await promise;

    expect(app.authType).toBe('error');
    expect(app.authMessage).toContain('ChainedTokenCredential authentication failed.');
  });
});
