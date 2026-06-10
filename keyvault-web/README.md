# KeyvaultWeb

Angular 18 app with a small Node.js API that updates Azure Key Vault secrets.

The browser does not call Key Vault directly. It sends requests to a local backend API, and the API uses Azure SDK credentials.

## Prerequisites

- Node.js 20+
- Azure login for local development: `az login`
- Access to the Key Vault with permission to set secrets

## Install

```bash
npm install
```

## Run locally

```bash
npm run dev
```

This starts:

- Angular UI on `http://localhost:4200`
- API on `http://localhost:3001`

## How auth works

The API uses `DefaultAzureCredential` from `@azure/identity`.

Credential chain in local development typically resolves using Azure CLI login (`az login`).
In Azure hosting, use Managed Identity and grant the identity Key Vault permissions.

## API endpoint

`POST /api/secrets/update`

Body:

```json
{
	"vaultName": "my-keyvault-name",
	"secretName": "my-secret",
	"secretValue": "new-secret-value"
}
```

## Environment

Copy `.env.example` to `.env` and adjust as needed.

- `API_PORT` default is `3001`

## Security notes

- Do not store Azure credentials in Angular code.
- Use least privilege for Key Vault access.
- For production, restrict CORS and add authentication/authorization to the API.

## Azure SDK references

- `@azure/identity` docs: https://learn.microsoft.com/javascript/api/overview/azure/identity-readme
- `@azure/keyvault-secrets` docs: https://learn.microsoft.com/javascript/api/overview/azure/keyvault-secrets-readme

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
