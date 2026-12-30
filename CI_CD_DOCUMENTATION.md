# GradMatch AI – CI/CD Pipeline Documentation

## 1. Overview

GradMatch AI uses a GitHub Actions CI/CD pipeline to automate repository validation, dependency security auditing, application building, code quality checks, Docker container testing, security scanning, and Docker image publishing.

The pipeline is designed to improve software quality, detect errors early, identify security vulnerabilities, and ensure that the Docker image can be built and tested successfully.

The workflow is implemented using GitHub Actions and integrated with Docker and GitHub Container Registry (GHCR).

## 2. CI/CD Architecture

The pipeline follows an automated sequence of validation, testing, security analysis, and publishing stages.

The main workflow is triggered by:

- Push events to the `ci-cd-setup` branch.
- Pull requests targeting the `ci-cd-setup` branch.

The pipeline includes 13 jobs. Each job performs a specific task, and the Docker image publishing job depends on the successful completion of the required validation and testing jobs.

### Pipeline Stages

1. Repository and documentation validation.
2. Dependency and Dockerfile security validation.
3. React application build and code quality checks.
4. Docker integration and container testing.
5. Docker image security scanning.
6. Unit testing and security analysis.
7. YAML validation.
8. Docker image publishing and SBOM generation.

## 3. Pipeline Jobs

The workflow contains the following 13 jobs:

| No. | Job Name | Description |
|---|---|---|
| 01 | Repository Validation | Validates repository structure and required project files. |
| 02 | Documentation Validation | Checks the project's documentation files. |
| 03 | Dependency Security Audit | Audits project dependencies to identify known security vulnerabilities. |
| 04 | Dockerfile Validation | Checks the Dockerfile for configuration and best-practice issues using Hadolint. |
| 05 | React Application Build | Installs dependencies and builds the React application. |
| 06 | Docker Container Testing | Builds and runs the Docker container and verifies that the application is accessible. |
| 07 | Docker Image Security Scan | Uses Trivy to scan the Docker image for operating system and library vulnerabilities. |
| 08 | React Code Quality (ESLint) | Analyzes React source code and identifies code quality issues. |
| 09 | Publish Docker Image to GHCR | Publishes the validated Docker image to GitHub Container Registry. |
| 10 | Unit Tests and Coverage | Executes unit tests and generates a coverage report. |
| 11 | CodeQL Security Analysis | Performs static code security analysis using GitHub CodeQL. |
| 12 | Gitleaks Secret Scanning | Scans the repository for accidentally exposed secrets and credentials. |
| 13 | YAML Validation | Validates YAML configuration files to detect syntax errors. |

### Job Dependencies

The workflow uses job dependencies to control execution and prevent publishing an image before the required checks are completed.

The publishing job depends on the other validation and testing jobs. It is configured to publish only on push events, not pull requests.

This ensures that the Docker image is published only after the required pipeline checks have succeeded.

## 4. Branch Strategy and Workflow Triggers

The CI/CD pipeline is configured to run on the `ci-cd-setup` branch.

This branch was used to implement and test the automation workflow without directly modifying the main development branch.

The workflow also uses concurrency control to prevent unnecessary overlapping executions for the same Git reference. Previous running workflows can be cancelled when a newer execution starts.

The workflow follows the principle of validating changes before publishing Docker images.

## 5. Docker Implementation

Docker is used to package GradMatch AI into a consistent and portable container image.

The project uses a multi-stage Docker build:

### Stage 1: Application Build

- Uses Node.js 22 Alpine as the build environment.
- Installs the required dependencies.
- Builds the React application.
- Generates the production-ready application files.

### Stage 2: Runtime Environment

- Uses Nginx Alpine as the runtime environment.
- Copies the generated production files into the Nginx web directory.
- Configures Nginx to serve the application.
- Includes a health check to verify container availability.

This approach separates the build environment from the runtime environment and reduces unnecessary dependencies in the final image.

## 6. Security Measures

Several security tools are integrated into the pipeline to improve the security of the project.

| Tool | Purpose |
|---|---|
| npm audit | Identifies known vulnerabilities in project dependencies. |
| Hadolint | Checks Dockerfile configuration and best practices. |
| Trivy | Scans Docker images for operating system and library vulnerabilities. |
| CodeQL | Performs static application security analysis. |
| Gitleaks | Detects exposed secrets and credentials. |
| GitHub Actions Permissions | Restricts workflow permissions according to job requirements. |

The workflow follows the principle of least privilege by using read-only repository permissions by default and granting package publishing permissions only to the publishing job.

## 7. Docker Image Publishing and SBOM

After the required jobs complete successfully, the workflow publishes the Docker image to GitHub Container Registry (GHCR).

The image is published using two tags:

- `ghcr.io/dughim/gradmatch-ai:latest`
- `ghcr.io/dughim/gradmatch-ai:<commit-sha>`

The `latest` tag provides a convenient reference to the most recently published image, while the commit SHA tag identifies the exact source revision associated with that image.

The workflow also generates a Software Bill of Materials (SBOM) in SPDX JSON format using Anchore.

The SBOM is uploaded as a GitHub Actions artifact named:

`gradmatch-docker-sbom`

The artifact is retained for 30 days to support dependency transparency and security review.

The test coverage report is also uploaded as an artifact named:

`gradmatch-coverage-report`

It is retained for 14 days.

## 8. Issues Encountered and Resolutions

During the implementation and testing of the CI/CD pipeline, two separate issues were encountered. Both were investigated and resolved before the final successful execution.

### 8.1 First Issue: Trivy Action Version Resolution Error

**Problem:**

During the initial workflow execution, GitHub Actions failed while preparing the required actions.

The following error appeared:

`Error: Unable to resolve action aquasecurity/trivy-action@0.28.0, unable to find version 0.28.0`

The workflow was unable to resolve the specified Trivy action version. As a result, the Docker Image Security Scan job failed before the actual security scan could start.

**Cause:**

The workflow referenced an action version that GitHub Actions could not resolve.

**Resolution:**

The Trivy action reference was updated from:

`aquasecurity/trivy-action@0.28.0`

to:

`aquasecurity/trivy-action@v0.36.0`

After updating the action reference, GitHub Actions was able to download and execute the Trivy action.

### 8.2 Second Issue: High-Severity Vulnerabilities Detected by Trivy

**Problem:**

After resolving the action version issue, Trivy successfully started scanning the Docker image.

However, the scan detected nine HIGH-severity vulnerabilities and no CRITICAL vulnerabilities.

The scan returned exit code `1`, causing the Docker Image Security Scan job to fail.

**Cause:**

The Docker image contained vulnerable operating system or library packages, including packages originating from the Alpine-based image environment.

The Trivy configuration was designed to fail the job when HIGH or CRITICAL vulnerabilities were detected.

The relevant configuration was:

```yaml
uses: aquasecurity/trivy-action@v0.36.0
with:
  image-ref: gradmatch-ai:scan
  format: table
  exit-code: '1'
  ignore-unfixed: true
  vuln-type: os,library
  severity: CRITICAL,HIGH
```

This configuration ensures that the scan checks both operating system and library vulnerabilities and returns a failure when vulnerabilities matching the specified severity levels are found.

**Resolution:**

The Docker image security scan configuration and the reported vulnerabilities were investigated.

The image and its security-related configuration were addressed before the final pipeline verification.

The objective was to ensure that the security scanning stage could complete successfully rather than bypassing or disabling the security check.

## 9. Final Verification and Results

After resolving the two issues, the CI/CD workflow was executed again.

The final execution completed successfully, with all 13 jobs showing successful results in GitHub Actions.

The successful execution verified the following:

- Repository and documentation validation completed.
- Dependency security auditing completed.
- Dockerfile validation completed.
- React application build completed.
- Docker container testing completed.
- Docker image security scanning completed.
- ESLint code quality analysis completed.
- Unit testing and coverage execution completed.
- CodeQL security analysis completed.
- Gitleaks secret scanning completed.
- YAML validation completed.
- Docker image publishing and SBOM generation completed.

The final successful run demonstrates that the automated pipeline can validate, build, test, scan, and publish the GradMatch AI Docker image through GitHub Actions.

## 10. Conclusion

The GradMatch AI CI/CD pipeline provides an automated process for validating application changes, testing the Docker environment, performing security checks, and publishing container images.

During implementation, two separate Trivy-related issues were identified and addressed: an action version resolution error and a subsequent vulnerability scan failure.

After troubleshooting, the final workflow completed successfully.

The resulting pipeline improves development reliability, supports early error detection, strengthens security validation, and provides a repeatable process for building and publishing GradMatch AI.

---

# Appendix A – CI/CD Execution Evidence

The following screenshots document the troubleshooting process and the final successful execution of the GradMatch AI CI/CD pipeline.

### Figure A1. Initial Trivy Action Version Resolution Error

The Docker Image Security Scan job failed because GitHub Actions could not resolve the specified Trivy action version (`0.28.0`). Job 08 was skipped as a result.

![Figure A1 – Trivy action version resolution error](image-2.png)

### Figure A2. Trivy Vulnerability Scan Failure

After updating the Trivy action version, the security scan executed successfully but detected nine HIGH-severity vulnerabilities, causing the job to fail.

![Figure A2 – Trivy vulnerability scan report](image-4.png)

### Figure A3. Final Successful CI/CD Execution

After troubleshooting and resolving the encountered issues, the final workflow execution completed successfully, with all 13 jobs showing successful results.

![Figure A3 – Final successful CI/CD pipeline](image-3.png)



