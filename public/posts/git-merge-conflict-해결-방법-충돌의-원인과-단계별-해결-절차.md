# Git Merge Conflict 해결 방법: 충돌의 원인과 단계별 해결 절차

## 증상: Merge Conflict 발생 시의 상황

개발 중에 Git을 사용하다 보면 Merge Conflict을 경험하게 됩니다. 이는 두 개 이상의 브랜치에서 동일한 파일의 같은 부분을 수정했을 때 발생합니다. 예를 들어, `git merge feature` 명령어를 실행했을 때 다음과 같은 메시지를 보게 될 수 있습니다:

![Git Merge Conflict 해결, 7단계로 완벽하게 끝내는 현실적 가이드 2026](/images/posts/git-merge-conflict-해결-방법-충돌의-원인과-단계별-해결-절차-00-340f2429.jpg)

<small>이미지 출처: https://junimi.tistory.com/835</small>

```
Auto-merging app.js
CONFLICT (content): Merge conflict in app.js
Automatic merge failed; fix conflicts and then commit the result.
```

이 메시지는 Git이 두 브랜치의 변경 사항을 자동으로 병합할 수 없음을 의미합니다. 충돌이 발생한 파일을 확인하고, 수동으로 해결해야 합니다.

## 원인: Merge Conflict의 주된 이유

Merge Conflict의 주된 원인은 두 명 이상의 개발자가 동일한 파일의 동일한 라인을 수정했기 때문입니다. 예를 들어, A가 `app.js`의 10번째 줄을 수정하고, B도 같은 줄을 수정한 경우, 두 변경 사항이 충돌하게 됩니다. 이 외에도 서로 다른 브랜치에서 수정된 내용이 겹칠 때도 발생할 수 있습니다. 이러한 상황은 팀원 간의 커뮤니케이션 부족이나 브랜치 관리 미비로 인해 자주 발생합니다.

## 확인 명령어: 충돌 상태 파악하기

충돌이 발생했을 때, 먼저 현재 상태를 확인해야 합니다. 다음 명령어를 사용하여 충돌 파일과 상태를 확인할 수 있습니다:

```
git status
```

이 명령어를 실행하면, "Unmerged paths:" 아래에 충돌이 발생한 파일 목록이 나타납니다. 충돌이 발생한 파일을 확인한 후, 해당 파일을 열어 충돌 마커(`<<<<<<<`, `=======`, `>>>>>>>`)를 찾아야 합니다.

## 해결 절차: Merge Conflict 해결하기

1. **충돌 파일 열기**: `git status`로 확인한 충돌 파일을 텍스트 편집기나 IDE로 엽니다.

2. **충돌 마커 이해하기**: 파일 내에서 충돌 마커를 확인합니다. 예를 들어:
   ```javascript
   <<<<<<< HEAD
   const greeting = '안녕하세요';
   =======
   const greeting = '안녕';
   >>>>>>> feature-branch
   ```
   여기서 `HEAD`는 현재 브랜치의 변경 사항을, `feature-branch`는 병합하려는 브랜치의 변경 사항을 나타냅니다.

3. **수동으로 수정하기**: 충돌 마커를 기준으로 어떤 코드를 최종적으로 남길지 결정합니다. 필요하다면 두 코드를 조합하여 새로운 코드를 작성할 수 있습니다.

4. **변경 사항 스테이징하기**: 수정을 완료한 후, 다음 명령어로 변경 사항을 스테이징합니다:
   ```bash
git add app.js
   ```

5. **충돌 해결 커밋하기**: 스테이징이 완료되면, 다음 명령어로 커밋합니다:
   ```bash
git commit -m "Merge conflict resolved"
   ```

6. **원격 저장소에 푸시하기**: 모든 작업이 완료되면, 변경 사항을 원격 저장소에 푸시합니다:
   ```bash
git push origin main
   ```

## 흔한 실수: Merge Conflict 해결 시 주의할 점

Merge Conflict을 해결할 때는 몇 가지 흔한 실수에 주의해야 합니다. 첫째, 충돌 마커를 지우지 않고 커밋하는 경우입니다. 이는 코드 오류를 유발할 수 있습니다. 둘째, 두 변경 사항을 모두 포함하는 경우, 로직의 충돌이 발생할 수 있습니다. 따라서, 변경 사항을 합칠 때는 반드시 의도를 명확히 해야 합니다.

## 재발 방지: 충돌 예방을 위한 체크리스트

1. **자주 Pull 하기**: 다른 팀원의 변경 사항을 자주 가져와서 충돌 가능성을 줄입니다.
2. **작은 단위로 커밋하기**: 변경 사항을 작고 자주 커밋하여, 충돌의 범위를 줄입니다.
3. **브랜치 관리 철저히 하기**: 브랜치를 오래 유지하지 말고, 가능한 빨리 병합하여 충돌을 피합니다.
4. **팀원과의 소통 강화하기**: 작업 중인 내용을 팀원과 공유하여, 충돌 가능성을 사전에 예방합니다.

이와 같은 방법으로 Git Merge Conflict을 효과적으로 해결하고, 재발을 방지할 수 있습니다. 실무에서 자주 발생하는 문제이므로, 각 단계와 주의사항을 숙지하고 활용하시기 바랍니다.

![참고 이미지](/images/posts/git-merge-conflict-해결-방법-충돌의-원인과-단계별-해결-절차-01-0e8b6474.webp)

<small>이미지 출처: https://neos35.tistory.com/411</small>

## 참고한 자료

- [Git rebase conflict 안전하게 해결｜중단부터 재시작까지](https://neos35.tistory.com/411)
- [Git Merge Conflict 해결, 7단계로 완벽하게 끝내는 현실적 가이드 2026](https://junimi.tistory.com/835)
- [Git 브랜치 전략 이해하기: 언제 나누고 언제 합칠까](https://kim-gpt.tistory.com/entry/git-branching-strategy)
- [VS Code 사용자를 위한 Git Merge Conflict 해결 가이드: 내장 에디터 200% 활용법](https://ilboard.tistory.com/26)
- [git 기초 사용법 — 자주 나는 에러 7가지와 해결 명령](https://datacodingschool.tistory.com/370)
