import unittest
from server import analyze, ROOT

class Tests(unittest.TestCase):
    def test_week(self):
        rows=analyze({})['rows']
        self.assertEqual(len(rows),1008)
        self.assertAlmostEqual(sum(r['e'] for r in rows),305.6645)
        self.assertAlmostEqual(sum(r['c'] for r in rows),1770.39)
        self.assertEqual(sum(r['alarm'] for r in rows),4)
        self.assertEqual(sum(r['day'] for r in rows),672)

    def test_import(self):
        csv=(ROOT/'telemetry.csv').read_text(encoding='utf-8-sig')
        config=(ROOT/'devices.json').read_text(encoding='utf-8-sig')
        for sep in ',;':
            data=analyze(dict(csv=csv.replace(',',sep),config=config,rates=[10,1,500]))
            self.assertAlmostEqual(sum(r['c'] for r in data['rows']),2587.025)
        with self.assertRaises(ValueError):
            analyze(dict(csv=csv+'\n'+csv.splitlines()[1]))

    def test_washer(self):
        rows=analyze({})['rows']
        active=sum(r['e'] for r in rows if r['id']=='DEV-03' and r['day'] and not r['standby'])
        self.assertAlmostEqual(active*3.55,56.56215)
