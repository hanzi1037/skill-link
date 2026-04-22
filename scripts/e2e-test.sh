#!/bin/bash
# End-to-end verification of Skill-Link flows against live API (http://localhost:5000)
# and frontend routing (http://127.0.0.1:5173)

API=http://localhost:5000/api
WEB=http://127.0.0.1:5173
PASS=0
FAIL=0
RESULTS=()

run() {
  local name="$1"; local expected="$2"; local actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    PASS=$((PASS+1))
    RESULTS+=("  ✅ $name")
  else
    FAIL=$((FAIL+1))
    RESULTS+=("  ❌ $name (expected=$expected got=$actual)")
  fi
}

http() {
  # http METHOD PATH [TOKEN] [BODY]
  local method=$1 path=$2 token=$3 body=$4
  local hdrs=("-H" "Content-Type: application/json")
  [[ -n "$token" ]] && hdrs+=("-H" "Authorization: Bearer $token")
  if [[ -n "$body" ]]; then
    curl -s -o /tmp/resp.json -w "%{http_code}" -X "$method" "$API$path" "${hdrs[@]}" -d "$body"
  else
    curl -s -o /tmp/resp.json -w "%{http_code}" -X "$method" "$API$path" "${hdrs[@]}"
  fi
}

json() {
  python3 -c "import sys,json; d=json.load(open('/tmp/resp.json')); print($1)" 2>/dev/null
}

unique=$(date +%s)
STUDENT_EMAIL="stu${unique}@nust.edu.pk"
CLIENT_EMAIL="cli${unique}@example.com"
PASSWORD="Password123!"

echo "═══════════════════════════════════════════════════════════"
echo "  SKILL-LINK END-TO-END VERIFICATION"
echo "═══════════════════════════════════════════════════════════"

echo
echo "── 1. Infrastructure"
code=$(curl -s -o /dev/null -w "%{http_code}" $API/health); run "API /api/health" 200 $code
code=$(curl -s -o /dev/null -w "%{http_code}" $WEB/); run "Frontend root" 200 $code

echo
echo "── 2. Auth: registration"
code=$(http POST /auth/register "" "{\"name\":\"Bad Student\",\"email\":\"bad@gmail.com\",\"password\":\"$PASSWORD\",\"role\":\"student\"}")
msg=$(json "d.get('message','')")
run "Reject student without .edu.pk" 400 $code
[[ "$msg" == "Only verified university students (.edu.pk emails) can register as freelancers." ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Exact SRS error message returned") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ SRS message mismatch: $msg"); }

code=$(http POST /auth/register "" "{\"name\":\"Temp Client\",\"email\":\"x@mailinator.com\",\"password\":\"$PASSWORD\",\"role\":\"client\"}")
run "Reject disposable email" 400 $code

code=$(http POST /auth/register "" "{\"name\":\"Weak\",\"email\":\"w@nust.edu.pk\",\"password\":\"123\",\"role\":\"student\"}")
run "Reject weak password" 400 $code

code=$(http POST /auth/register "" "{\"name\":\"Student One\",\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"student\"}")
run "Register student (.edu.pk) succeeds" 201 $code

code=$(http POST /auth/register "" "{\"name\":\"Client One\",\"email\":\"$CLIENT_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"client\"}")
run "Register client (any email) succeeds" 201 $code

code=$(http POST /auth/register "" "{\"name\":\"Dup\",\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"student\"}")
run "Reject duplicate email" 409 $code

echo
echo "── 3. Auth: login gate on email verification"
code=$(http POST /auth/login "" "{\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\"}")
run "Login blocked before verification" 403 $code

# Flip emailVerified directly in Mongo so we can proceed
docker exec skilllink-mongo mongosh --quiet skill_link --eval "db.users.updateMany({email: /${unique}/}, {\$set: {emailVerified: true}})" > /dev/null

code=$(http POST /auth/login "" "{\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\"}")
run "Login after verification" 200 $code
STOKEN=$(json "d['token']")

code=$(http POST /auth/login "" "{\"email\":\"$CLIENT_EMAIL\",\"password\":\"$PASSWORD\"}")
run "Client login" 200 $code
CTOKEN=$(json "d['token']")

code=$(http POST /auth/login "" "{\"email\":\"$CLIENT_EMAIL\",\"password\":\"wrong\"}")
run "Reject wrong password" 401 $code

code=$(http GET /auth/me "$STOKEN")
run "GET /auth/me with token" 200 $code
role=$(json "d['user']['role']")
[[ "$role" == "student" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ /auth/me returns correct role") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ role=$role"); }

code=$(http GET /auth/me "")
run "Reject /auth/me without token" 401 $code

echo
echo "── 4. Auth: forgot/reset password"
code=$(http POST /auth/forgot-password "" "{\"email\":\"$CLIENT_EMAIL\"}")
run "Forgot password (sends link)" 200 $code
code=$(http POST /auth/forgot-password "" "{\"email\":\"nope@x.com\"}")
run "Forgot password returns 200 for unknown (no enumeration)" 200 $code

echo
echo "── 5. User profile + search"
code=$(http PATCH /users/me "$STOKEN" "{\"university\":\"NUST\",\"skills\":[\"React\",\"Node.js\"],\"bio\":\"MERN developer\"}")
run "Student updates profile" 200 $code
STUDENT_ID=$(json "d['user']['_id']")

code=$(http GET /users/$STUDENT_ID "")
run "Public profile (no auth)" 200 $code

code=$(http GET "/users/search?sort=rating&limit=10" "")
run "Search freelancers" 200 $code

echo
echo "── 6. Gigs CRUD + filters"
code=$(http POST /gigs "$CTOKEN" '{"title":"Client gig attempt","description":"x","price":10,"deliveryDays":1}')
run "Client cannot create gigs" 403 $code

code=$(http POST /gigs "$STOKEN" '{"title":"Build a responsive React website","description":"I will build a professional, SEO-optimized React website using Vite + Tailwind.","price":75,"deliveryDays":5,"skills":["React","Tailwind","Vite"]}')
run "Student creates gig" 201 $code
GIG_ID=$(json "d['gig']['_id']")

code=$(http GET "/gigs?q=React" "")
run "Search gigs by keyword" 200 $code
count=$(json "len(d['items'])")
[[ "$count" -ge 1 ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Keyword search returns results (count=$count)") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ Keyword search empty"); }

code=$(http GET "/gigs?skill=React" "")
run "Filter gigs by skill" 200 $code

code=$(http GET "/gigs?minPrice=50&maxPrice=100" "")
run "Filter gigs by price range" 200 $code

code=$(http GET "/gigs?sort=rating" "")
run "Sort gigs by rating" 200 $code

code=$(http GET "/gigs/$GIG_ID" "")
run "Get single gig" 200 $code

code=$(http PATCH /gigs/$GIG_ID "$STOKEN" '{"price":85}')
run "Owner updates gig" 200 $code

code=$(http PATCH /gigs/$GIG_ID "$CTOKEN" '{"price":1}')
run "Non-owner cannot update gig" 403 $code

echo
echo "── 7. Full order + escrow flow"
code=$(http POST /orders "$STOKEN" "{\"gigId\":\"$GIG_ID\"}")
run "Student cannot place order" 403 $code

code=$(http POST /orders "$CTOKEN" "{\"gigId\":\"$GIG_ID\",\"requirements\":\"Please use dark theme\"}")
run "Client places order" 201 $code
ORDER_ID=$(json "d['order']['_id']")
PAYMENT_ID=$(json "d['payment']['_id']")
pstatus=$(json "d['payment']['status']")
[[ "$pstatus" == "pending" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Initial payment status=pending") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ payment status=$pstatus"); }

code=$(http POST /orders/$ORDER_ID/confirm-payment "$CTOKEN")
run "Client funds escrow" 200 $code
pstatus=$(json "d['payment']['status']")
[[ "$pstatus" == "in_escrow" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Funds moved to in_escrow") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ escrow status=$pstatus"); }

code=$(http POST /orders/$ORDER_ID/deliver "$CTOKEN")
run "Client cannot deliver" 403 $code

code=$(http POST /orders/$ORDER_ID/deliver "$STOKEN" '{"note":"Delivered, ready for review"}')
run "Student delivers" 200 $code

code=$(http POST /orders/$ORDER_ID/approve "$STOKEN")
run "Student cannot approve" 403 $code

code=$(http POST /orders/$ORDER_ID/approve "$CTOKEN")
run "Client approves → release" 200 $code
pstatus=$(json "d['payment']['status']")
ostatus=$(json "d['order']['status']")
[[ "$pstatus" == "released" && "$ostatus" == "completed" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Payment=released, Order=completed") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ payment=$pstatus order=$ostatus"); }

# Receipt
code=$(curl -s -o /tmp/receipt.pdf -w "%{http_code}" $API/payments/$PAYMENT_ID/receipt -H "Authorization: Bearer $CTOKEN")
run "Receipt PDF generated" 200 $code
magic=$(head -c 4 /tmp/receipt.pdf)
[[ "$magic" == "%PDF" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Receipt is valid PDF") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ Not a PDF: $magic"); }

# Earnings incremented
code=$(http GET /auth/me "$STOKEN")
earnings=$(json "d['user']['earningsTotal']")
[[ "$earnings" == "85" ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Student earnings incremented to \$85") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ earnings=$earnings"); }

echo
echo "── 8. Reviews"
code=$(http POST /reviews "$CTOKEN" "{\"orderId\":\"$ORDER_ID\",\"rating\":5,\"comment\":\"Excellent work!\"}")
run "Client reviews completed order" 201 $code

code=$(http POST /reviews "$CTOKEN" "{\"orderId\":\"$ORDER_ID\",\"rating\":4,\"comment\":\"dup\"}")
run "Reject duplicate review" 409 $code

code=$(http POST /reviews "$STOKEN" "{\"orderId\":\"$ORDER_ID\",\"rating\":5,\"comment\":\"x\"}")
run "Student cannot review" 403 $code

code=$(http GET "/reviews?student=$STUDENT_ID" "")
run "List reviews for student" 200 $code

echo
echo "── 9. Chat / messaging"
code=$(http GET /messages/conversations "$CTOKEN")
run "List conversations (client)" 200 $code

code=$(http GET /messages/conversations/by-order/$ORDER_ID "$CTOKEN")
run "Get conversation by order (client)" 200 $code
CONV_ID=$(json "d['conversation']['_id']")

code=$(http GET /messages/conversations/by-order/$ORDER_ID "$STOKEN")
run "Get conversation by order (student)" 200 $code

code=$(http POST /messages/conversations/$CONV_ID/messages "$CTOKEN" '{"text":"Hi, when can you start?"}')
run "Client sends message" 201 $code

code=$(http POST /messages/conversations/$CONV_ID/messages "$STOKEN" '{"text":"Ready now!"}')
run "Student sends message" 201 $code

code=$(http GET /messages/conversations/$CONV_ID/messages "$CTOKEN")
run "Load message history" 200 $code
mcount=$(json "len(d['items'])")
[[ "$mcount" -ge 2 ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Messages persisted (count=$mcount)") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ msg count=$mcount"); }

# Create a 3rd party user to test authorization
OUTSIDER_EMAIL="out${unique}@example.com"
http POST /auth/register "" "{\"name\":\"Outsider\",\"email\":\"$OUTSIDER_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"client\"}" > /dev/null
docker exec skilllink-mongo mongosh --quiet skill_link --eval "db.users.updateOne({email: '$OUTSIDER_EMAIL'}, {\$set: {emailVerified: true}})" > /dev/null
OTOKEN=$(curl -s -X POST $API/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"$OUTSIDER_EMAIL\",\"password\":\"$PASSWORD\"}" | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

code=$(http GET /messages/conversations/by-order/$ORDER_ID "$OTOKEN")
run "Third-party cannot access conversation" 403 $code

code=$(http GET /messages/conversations/$CONV_ID/messages "$OTOKEN")
run "Third-party cannot list messages" 403 $code

echo
echo "── 10. Notifications"
code=$(http GET /notifications "$STOKEN")
run "Student notifications list" 200 $code
ncount=$(json "len(d['items'])")
[[ "$ncount" -ge 1 ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Student received notifications (count=$ncount)") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ notif count=$ncount"); }

code=$(http POST /notifications/read-all "$STOKEN")
run "Mark all notifications read" 200 $code

echo
echo "── 11. Admin panel"
ATOKEN=$(curl -s -X POST $API/auth/login -H 'Content-Type: application/json' -d '{"email":"admin@skill-link.local","password":"Admin@12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

code=$(http GET /admin/analytics "$ATOKEN")
run "Admin analytics" 200 $code

code=$(http GET /admin/users "$ATOKEN")
run "Admin user list" 200 $code

code=$(http GET /admin/verifications "$ATOKEN")
run "Admin verifications list" 200 $code

code=$(http GET /admin/disputes "$ATOKEN")
run "Admin disputes list" 200 $code

# Non-admin cannot access
code=$(http GET /admin/analytics "$CTOKEN")
run "Non-admin blocked from /admin" 403 $code

# Ban a user then unban
code=$(http PATCH /admin/users/$STUDENT_ID/status "$ATOKEN" '{"status":"banned"}')
run "Admin bans user" 200 $code
code=$(http GET /auth/me "$STOKEN")
run "Banned user blocked (GET /me 403)" 403 $code
http PATCH /admin/users/$STUDENT_ID/status "$ATOKEN" '{"status":"active"}' > /dev/null

echo
echo "── 12. Dispute flow"
# Create second order and dispute it
code=$(http POST /orders "$CTOKEN" "{\"gigId\":\"$GIG_ID\"}")
ORDER2_ID=$(json "d['order']['_id']")
http POST /orders/$ORDER2_ID/confirm-payment "$CTOKEN" > /dev/null
code=$(http POST /orders/$ORDER2_ID/dispute "$CTOKEN" '{"reason":"Quality did not meet requirements"}')
run "Client opens dispute" 201 $code

code=$(http GET /admin/disputes "$ATOKEN")
run "Dispute visible to admin" 200 $code
dcount=$(json "len([x for x in d['items'] if x['status']=='open'])")
[[ "$dcount" -ge 1 ]] && PASS=$((PASS+1)) && RESULTS+=("  ✅ Open dispute found by admin") || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ no open disputes"); }

DISPUTE_ID=$(json "[x['_id'] for x in d['items'] if x['status']=='open'][0]")
code=$(http POST /admin/disputes/$DISPUTE_ID/resolve "$ATOKEN" '{"action":"refund","note":"refunded to client"}')
run "Admin refunds disputed payment" 200 $code

echo
echo "── 13. Frontend SPA routing (HTTP 200 for all routes)"
for path in "/" "/login" "/register" "/forgot-password" "/gigs" "/gigs/xyz" "/orders" "/chat" "/admin" "/me" "/users/xxx" "/verify-email" "/reset-password" "/random-404"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$WEB$path")
  run "GET $path" 200 $code
done

echo
echo "── 14. Rate limiting"
# Hit auth 105 times fast - should see 429 eventually (limit=100 per 15min)
codes=$(for i in $(seq 1 105); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST $API/auth/login -H 'Content-Type: application/json' -d '{"email":"x@x.com","password":"x"}'
done | sort -u | tr '\n' ',')
echo "    unique codes observed: $codes" >&2
echo "$codes" | grep -q 429 && { PASS=$((PASS+1)); RESULTS+=("  ✅ Rate limit returns 429 after threshold"); } || { FAIL=$((FAIL+1)); RESULTS+=("  ❌ No 429 observed"); }

echo
echo "═══════════════════════════════════════════════════════════"
echo "  RESULTS"
echo "═══════════════════════════════════════════════════════════"
printf '%s\n' "${RESULTS[@]}"
echo
echo "  Total: $((PASS+FAIL))  |  ✅ Passed: $PASS  |  ❌ Failed: $FAIL"
[[ $FAIL -eq 0 ]] && echo "  🎉 ALL FLOWS WORKING" || echo "  ⚠️  Some checks failed"
