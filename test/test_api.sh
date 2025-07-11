#!/bin/bash

# 设置API基础URL
# API_URL="http://localhost:18088"
API_URL="https://purplestyle.cn"

# 模拟的OpenID
TEST_1_OPENID="test_user_123_0709"
TEST_2_OPENID="test_user_321_0709"

echo "=== 测试用户邀请流程 ==="

echo -e "\n1. 第一个用户登录（邀请人）"
RESPONSE1=$(curl -s -X POST "$API_URL/api/login" \
  -H "Content-Type: application/json" \
  -d '{
    "openId": "'$TEST_1_OPENID'",
    "nickname": "张三",
    "avatarUrl": "https://example.com/avatar1.jpg"
  }')
echo "响应: $RESPONSE1"

# 从响应中提取邀请码
INVITE_CODE=$(echo $RESPONSE1 | grep -o '"inviteCode":"[^"]*' | cut -d'"' -f4)
echo "获取到的邀请码: $INVITE_CODE"

echo -e "\n2. 第二个用户通过邀请码登录（被邀请人）"
RESPONSE2=$(curl -s -X POST "$API_URL/api/login" \
  -H "Content-Type: application/json" \
  -d '{
    "openId": "'$TEST_2_OPENID'",
    "nickname": "李四",
    "avatarUrl": "https://example.com/avatar2.jpg",
    "inviteCode": "'$INVITE_CODE'"
  }')
echo "响应: $RESPONSE2"

echo -e "\n3. 查看第一个用户的积分（应该是50分）"
RESPONSE3=$(curl -s -X GET "$API_URL/api/points" \
  -H "X-WX-OpenID: $TEST_1_OPENID")
echo "响应: $RESPONSE3"

echo -e "\n4. 查看第二个用户的积分（应该是40分）"
RESPONSE4=$(curl -s -X GET "$API_URL/api/points" \
  -H "X-WX-OpenID: $TEST_2_OPENID")
echo "响应: $RESPONSE4"

echo -e "\n=== 测试积分消耗流程 ==="

echo -e "\n5. 第一个用户消耗20积分"
RESPONSE5=$(curl -s -X POST "$API_URL/api/points/consume" \
  -H "Content-Type: application/json" \
  -H "X-WX-OpenID: $TEST_1_OPENID" \
  -d '{
    "points": 20,
    "description": "购买商品A"
  }')
echo "响应: $RESPONSE5"

echo -e "\n6. 查看第一个用户的剩余积分（应该是30分）"
RESPONSE6=$(curl -s -X GET "$API_URL/api/points" \
  -H "X-WX-OpenID: $TEST_1_OPENID")
echo "响应: $RESPONSE6"

echo -e "\n7. 测试积分不足的情况（尝试消耗100积分）"
RESPONSE7=$(curl -s -X POST "$API_URL/api/points/consume" \
  -H "Content-Type: application/json" \
  -H "X-WX-OpenID: $TEST_1_OPENID" \
  -d '{
    "points": 100,
    "description": "购买商品B"
  }')
echo "响应: $RESPONSE7"

echo -e "\n=== 测试完成 ===" 