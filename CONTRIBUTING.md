# Contributing to Open Profiler

First off, thanks for taking the time to contribute! ❤️

> And if you like the project, but just don't have time to contribute, that's fine. There are other easy ways to support the project and show your appreciation, which we would also be very happy about:
>
> - Star the project
> - Tweet about it
> - Refer this project in your project's readme
> - Mention the project at local meetups and tell your friends/colleagues

## Getting Started

1. Fork the repository
2. Clone the forked repository to your local
3. Create a new branch for your changes
4. Make your changes and commit them (Follow the [Commit Message Guidelines](https://github.com/angular/angular/blob/22b96b9/CONTRIBUTING.md#-commit-message-guidelines))
5. Push your changes to your fork
6. Open a pull request on the main repository.

## Code Style

- Follow the existing code style.
- Use clear and descriptive variable and function names.
- Keep code modular and DRY (Don't Repeat Yourself).

## Reporting Issues

If you encounter any issues or have suggestions, please open an issue on the [issue tracker](https://github.com/Til0r/open-profiler/issues).

## Pull Request Guidelines

- Include a clear and concise description of your changes in the pull request.
- Reference any relevant issues.
- Make sure your code passes all tests.
- Squash your commits before merging.

## Before You Open a Pull Request

Run the same checks as the CI workflow:

```bash
npx ng lint
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

Content (text, links, images) belongs in `config/`, not in component code.

## Secrets

This is a public repository. Never commit tokens, keys, account IDs or personal data. Keep local values in a `.env` file (see [`.env.example`](.env.example)); git ignores it. See [SECURITY](SECURITY.md) for how to report a problem.

## Code of Conduct

Please read [CODE OF CONDUCT](CODE_OF_CONDUCT.md) so that you can understand what actions will and will not be tolerated.
