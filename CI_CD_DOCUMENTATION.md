# GradMatch AI – CI/CD Pipeline Documentation

## 1. Overview

GradMatch AI uses a GitHub Actions CI/CD pipeline to automate code validation, application building, security analysis, Docker image testing, and container image publishing.

The pipeline aims to improve software quality, detect potential issues early, and ensure that the Docker image is ready for deployment.

## 2. CI/CD Architecture

The pipeline follows this sequence:

**Code Push / Pull Request → Validation → Build → Security Scanning → Docker Testing → Image Publishing**

The workflow is configured to run on the `ci-cd-setup` branch, keeping the CI/CD implementation isolated from the `main` branch.

## 3. Pipeline Jobs

The workflow consists of eight independent jobs:

| Job | Purpose |
|---|---|
| 1. Repository Structure Validation | Checks the required project files and directory structure. |
| 2. Documentation Validation | Validates the presence and basic structure of documentation files. |
| 3. Dependency Security Audit | Audits project dependencies for known security vulnerabilities using npm audit. |
| 4. Dockerfile Quality Check | Analyzes Dockerfile best practices using Hadolint. |
| 5. React Application Build | Installs dependencies and verifies that the React application builds successfully. |
| 6. Docker Container Testing | Builds and runs the Docker image and performs an HTTP smoke test. |
| 7. Docker Image Security Scan | Scans the Docker image for known vulnerabilities using Trivy. |
| 8. Publish Docker Image to GHCR | Publishes the verified Docker image to GitHub Container Registry. |

## 4. Branch Strategy and Workflow Triggers

The CI/CD implementation is maintained on a dedicated branch:

`ci-cd-setup`

The workflow is configured to run for pushes and pull requests targeting this branch.

This approach allows the team to develop and validate the pipeline without directly modifying the `main` branch.

## 5. Docker Implementation

The project uses a multi-stage Docker build.

- **Build Stage:** Uses Node.js to install dependencies and generate the production React build.
- **Runtime Stage:** Uses Nginx Alpine to serve the generated static application files.

The Docker configuration also includes:

- `.dockerignore` to exclude unnecessary files from the build context.
- `nginx.conf` to configure Nginx and support client-side routing.
- Alpine package upgrades to address identified operating-system vulnerabilities.

## 6. Security Measures

The pipeline includes multiple security checks:

### Dependency Security
Uses `npm audit` to identify known vulnerabilities in application dependencies.

### Dockerfile Analysis
Uses Hadolint to identify Dockerfile quality and security issues.

### Container Image Scanning
Uses Trivy to scan the Docker image for known vulnerabilities.

During local verification, the updated Docker image reported:

| Severity | Findings |
|---|---:|
| Critical | 0 |
| High | 0 |

These results reflect the scanned image at the time of testing.

## 7. Docker Image Publishing

After successful validation and testing, the pipeline publishes the Docker image to GitHub Container Registry (GHCR).

**Published image:**

`ghcr.io/dughim/gradmatch-ai:latest`

### Pull the image

```bash
docker pull ghcr.io/dughim/gradmatch-ai:latest
```

### Run the container

```bash
docker run -d --name gradmatch-container -p 8080:80 ghcr.io/dughim/gradmatch-ai:latest
```

### Access the application

```text
http://localhost:8080
```

## 8. Verification and Test Results

The CI/CD pipeline was successfully executed on the `ci-cd-setup` branch.

The verification activities included:

- Successful execution of all eight GitHub Actions jobs.
- Successful React production build.
- Successful Docker image build.
- Successful Docker container startup.
- Successful HTTP smoke test.
- Successful Trivy scan with zero High and Critical findings.
- Successful publishing of the Docker image to GHCR.
- Successful pulling of the published image from GHCR.
- Successful execution and HTTP response verification of the published image.

The published image was also tested independently of the local build using Docker.

## 9. Conclusion

The GradMatch AI CI/CD pipeline provides an automated process for validating application changes, building Docker images, performing security checks, and publishing container images.

The successful pipeline execution and independent GHCR image verification demonstrate that the application can be built, tested, scanned, and distributed through an automated workflow.

---

**Project:** GradMatch AI  
**CI/CD Platform:** GitHub Actions  
**Containerization:** Docker  
**Container Registry:** GitHub Container Registry (GHCR)  
**Security Tools:** npm audit, Hadolint, Trivy  
**Deployment Target:** Docker / Nginx
