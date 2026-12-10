# Release promotion / 发行同步

Iseo UI promotes approved snapshots from its development workspace to its public repository. Each promotion needs a version identifier, the exact exported file list and hashes, documented permissions, a tested build, and owner approval for the intended publication channels. Publishing source, enabling Pages, selecting a project license and publishing packages are separate decisions.

1. Prepare the candidate as an export of approved paths. Validate both its tracked Git tree and the expanded site artifact against the approved hashes and file lists.
2. Prepare a normal commit based on the current public `main` in a separate public checkout. The first publication uses an independent root commit. Keep the development history and internal evidence in the private workspace.
3. After publication approval, push the reviewed public commit. If Pages is also approved, select GitHub Actions as its source and run the deployment workflow from `main`. Verify the deployed URL, resources, language switching and refreshes before recording the release.
4. Retain the release identifier, source/export mapping, approved hashes, public commit and deployment result in the maintenance record. Use a forward commit or a revert for corrections.

每次同步以已审核的精确快照为单位。审核 Git 跟踪文件和解包后的站点产物，并按渠道取得授权。公开仓库使用独立历史，后续版本在公开 `main` 上追加提交。直接镜像私有仓库、同步未批准提交或强制覆盖发行历史均不属于同步流程。
