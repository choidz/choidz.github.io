# Prisma migrate failed 해결: 원인 확인부터 안전한 복구까지

Prisma Migrate를 실행하다 보면 migration 적용이 중단되거나, 로컬에서는 성공한 변경이 배포 환경에서 실패할 수 있습니다. 이때 중요한 점은 오류 문구만 보고 데이터베이스를 바로 초기화하거나 migration 기록을 강제로 바꾸지 않는 것입니다. 먼저 실패한 환경과 migration 상태, 실제 데이터베이스의 변경 여부부터 확인해야 안전하게 복구할 수 있습니다.

## 증상과 오류 메시지

`prisma migrate dev` 또는 `prisma migrate deploy` 실행 중 실패 메시지가 나오고, 이후 같은 데이터베이스에서 새 migration이 더 이상 진행되지 않는 상황이 대표적입니다. 오류 상세는 터미널 출력뿐 아니라 Prisma가 관리하는 `_prisma_migrations` 테이블의 `logs` 항목에도 남을 수 있으므로, 우선 실패한 migration 이름과 오류의 구체적인 원인을 찾아야 합니다.

대표적으로 migration SQL의 문법 오류, 데이터가 이미 있는 테이블에 기본값 없는 필수 컬럼을 추가한 경우, 실행 중 프로세스나 데이터베이스가 중단된 경우에 실패할 수 있습니다. 개발 환경에서 실행한 `migrate dev`는 shadow database를 사용하므로, 오류가 실제 개발 DB에 적용되는 단계에서 났는지 shadow database에서 났는지도 메시지로 구분해 보세요. 원인별 사례는 [Troubleshooting](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/troubleshooting) 문서에서 확인할 수 있습니다.

```text
Error: P3018
A migration failed to apply. New migrations cannot be applied before the error is recovered from.
```

위 로그는 이해를 돕기 위한 예시입니다. 실제 코드와 문구는 Prisma 버전, 데이터베이스 종류, 실패한 SQL 문장에 따라 달라질 수 있으니, 예시 코드만 기준으로 원인을 단정하지 마세요.

## 원인

첫 번째로 확인할 것은 migration 파일 안의 SQL과 기존 데이터의 관계입니다. 예를 들어 `NOT NULL` 컬럼을 추가할 때 기존 행을 채울 기본값이나 데이터 보정 절차가 없다면, 테이블이 비어 있지 않은 환경에서 적용이 실패할 수 있습니다. `schema.prisma`만 보고 판단하지 말고 실제 생성된 `migration.sql`을 열어 실행할 DDL과 데이터 변경 내용을 함께 확인해야 합니다.

두 번째는 migration 이력과 데이터베이스 스키마가 서로 달라진 경우입니다. migration 파일을 수정하거나 삭제했거나, Prisma 이력에 기록되지 않은 수동 스키마 변경이 있으면 이력이 예상한 결과와 실제 DB 상태가 일치하지 않을 수 있습니다. `migrate dev`는 shadow database에서 기존 migration을 다시 적용해 drift를 살피므로, 이 과정에서 발생한 문제라면 shadow database 생성 권한과 연결 설정도 점검해야 합니다. shadow database의 역할은 [About the shadow database](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database) 문서에 설명되어 있습니다.

![Prisma migration failed 해결 기술 다이어그램](/images/posts/prisma-migrate-failed-해결-원인-확인부터-안전한-복구까지-00-generated.svg)

마지막으로 개발과 운영의 복구 방법은 같지 않습니다. 개발용 데이터베이스를 초기화할 수 있는 상황과 운영 데이터가 보존되어야 하는 상황을 구분해야 하며, 운영에서는 실패한 SQL이 일부 반영됐는지부터 데이터베이스 담당자와 확인하는 편이 안전합니다.

## 확인 명령어

먼저 프로젝트가 연결하는 데이터베이스가 의도한 환경인지 확인하고 migration 상태를 조회합니다. `migrate status`는 로컬 migration 파일과 데이터베이스의 migration 테이블을 비교하는 명령이므로, 출력에 실패 항목이나 로컬·DB 간 이력 차이가 있는지 살펴보세요. Prisma CLI v7의 명령과 용도는 [migrate 명령 문서](https://www.prisma.io/docs/cli/v7/migrate)에서 확인할 수 있습니다.

```bash
npx prisma migrate status
```

그다음 실패한 migration 파일을 열어 문제가 된 SQL을 살펴봅니다. 로그에서 오류 문장, 테이블·컬럼명, 제약 조건, 연결 오류를 확인하고, 데이터베이스 자체에서 해당 객체와 기존 데이터가 어떤 상태인지 읽기 전용 조회로 점검하세요. 연결 문자열의 비밀번호 등 민감 정보는 터미널 로그나 티켓에 그대로 붙여 넣지 않습니다.

```text
prisma/migrations/<migration_name>/migration.sql
```

실패 로그가 데이터베이스에 기록되어 있는지 확인할 때는 해당 DB의 SQL 클라이언트에서 migration 테이블을 조회할 수 있습니다. 다만 테이블·컬럼 구조를 임의로 수정하지 말고, 조회 결과와 실행 로그를 대조하는 용도로만 사용하세요.

```sql
SELECT migration_name, finished_at, rolled_back_at, logs
FROM _prisma_migrations
ORDER BY started_at DESC;
```

## 해결 절차

먼저 실패한 환경을 개발·테스트와 스테이징·운영으로 분류하고, 복구 전 백업이나 복구 가능한 스냅샷이 있는지 확인합니다. 다음으로 migration 파일의 실패 SQL과 로그를 비교해 원인을 해결합니다. 필수 컬럼 추가가 문제라면 기존 행에 값을 채우는 단계나 적절한 기본값을 설계한 뒤, 변경 내용을 검증해야 합니다. 문제를 고친 후 개발 환경에서 변경한 migration을 적용하고 결과 스키마와 데이터를 확인합니다.

개발 데이터베이스를 버려도 되는 경우에는 migration 파일을 수정한 뒤 `migrate reset`으로 데이터베이스를 초기화하고 migration을 다시 적용하는 방법을 고려할 수 있습니다. 이 명령은 개발 데이터베이스의 데이터를 삭제하므로, 운영이나 보존해야 할 데이터가 있는 DB에는 실행하지 마세요. Prisma 공식 문제 해결 문서도 개발 환경에서 원인을 고친 뒤 reset하는 흐름을 안내합니다.

```bash
# 개발 전용: 대상 DB의 데이터가 삭제되어도 되는지 먼저 확인하세요.
npx prisma migrate reset
```

운영 환경에서는 무조건 reset하지 않습니다. 먼저 DB에 실패한 migration의 변경이 어느 정도 반영됐는지 조사하고, 필요한 스키마·데이터 조치를 계획한 뒤 migration 이력을 맞춰야 합니다. 실패한 migration을 실제로 되돌려 재적용할 상태라면 `migrate resolve --rolled-back`을 검토할 수 있고, SQL 작업을 모두 완료해 DB가 해당 migration의 결과와 일치한다고 확인한 경우에만 `--applied`를 고려하세요. `resolve`는 실패 migration의 이력을 정리하는 명령이지, SQL을 대신 실행하거나 스키마를 자동으로 복구하는 명령이 아닙니다. 적용 조건과 사용 사례는 [migrate resolve](https://www.prisma.io/docs/cli/v7/migrate/resolve) 문서에 나와 있습니다.

```bash
# 실제 데이터베이스 상태를 점검하고 복구 계획을 확정한 뒤 실행합니다.
npx prisma migrate resolve --rolled-back <migration_name>

# migration의 SQL 효과가 이미 DB에 반영된 것이 확인된 경우에만 선택합니다.
npx prisma migrate resolve --applied <migration_name>
```

복구 후에는 상태를 다시 확인하고, 남은 migration이 의도한 순서로 적용되는지 검증합니다. 개발에서는 새 migration을 생성·적용하는 `migrate dev`를 사용하고, 배포 환경에서는 이미 만들어져 저장소에 포함된 migration을 적용하는 `migrate deploy`를 사용합니다. 개발과 운영의 역할 구분은 [Development and production](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production) 문서를 참고하세요.

```bash
npx prisma migrate status
npx prisma migrate deploy
```

## 흔한 실수

가장 위험한 실수는 운영 DB의 오류를 개발 환경처럼 `migrate reset`으로 해결하려는 것입니다. reset은 데이터 삭제를 수반하므로, 명령 실행 전 현재 연결 대상과 데이터 보존 요구를 반드시 확인해야 합니다. 명령이 실패한 것처럼 보여도 일부 DDL이나 데이터 변경이 이미 반영됐을 수 있으므로, 로그와 실제 DB 상태를 확인하지 않은 채 같은 SQL을 반복 실행하지 마세요.

또한 migration 파일만 고치고 이미 적용된 다른 환경과의 차이를 확인하지 않는 것도 문제입니다. 여러 환경에서 공유하는 migration은 적용 이력과 파일 내용이 함께 관리되어야 하며, 이미 다른 DB에 반영한 migration을 임의로 수정하면 환경 간 결과가 달라질 수 있습니다. `migrate resolve --applied`를 오류를 없애는 용도로 무조건 실행하는 방식도 피해야 합니다. 이 명령은 실제 DB가 migration 결과와 일치하는지 확인한 뒤에만 이력 정리에 사용해야 합니다.

## 재발 방지

필수 컬럼 추가나 데이터 타입 변경처럼 기존 데이터에 영향을 주는 작업은 migration을 적용하기 전에 SQL을 검토하고, 실제 데이터가 들어 있는 개발·스테이징 DB에서 미리 검증하세요. Prisma는 필요하면 migration 생성과 적용을 분리할 수 있으므로, 팀 리뷰가 필요한 변경은 `--create-only`로 파일을 먼저 만들고 SQL 및 데이터 보정 절차를 확인한 뒤 적용하는 방식이 유용합니다. `migrate dev`의 동작과 옵션은 [prisma migrate dev](https://www.prisma.io/docs/cli/v7/migrate/dev) 문서에 정리되어 있습니다.

배포 파이프라인에서는 migration 적용 전에 대상 환경을 명확히 하고, 백업·롤백이 아닌 복구 계획을 마련해 두세요. CI에서 migration 파일을 저장소에 포함했는지, 팀원이 만든 migration이 서로 충돌하지 않는지 점검하고, 배포 후에는 `migrate status`로 적용 결과를 확인하는 절차를 추가하면 이력 불일치를 조기에 발견할 수 있습니다. 무엇보다 오류를 덮기 위해 DB 이력 테이블을 직접 수정하지 말고, 실패 원인과 실제 데이터베이스 상태를 일치시키는 순서로 복구하는 것이 안전합니다.

## 참고한 자료

- [Troubleshooting (Prisma ORM v7)](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/troubleshooting)
- [About the shadow database (Prisma ORM v7)](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)
- [Prisma migrate commands (Prisma CLI v7)](https://www.prisma.io/docs/cli/v7/migrate)
- [prisma migrate dev (Prisma CLI v7)](https://www.prisma.io/docs/cli/v7/migrate/dev)
- [prisma migrate resolve (Prisma CLI v7)](https://www.prisma.io/docs/cli/v7/migrate/resolve)
- [Development and production (Prisma ORM v7)](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)
