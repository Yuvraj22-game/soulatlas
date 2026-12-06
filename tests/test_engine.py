import unittest
from datetime import datetime,timezone
from engine import calculate, category_weights

class EngineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.report=calculate(datetime(1801,1,2,3,4,tzinfo=timezone.utc))
    def test_rankings(self):
        self.assertEqual(self.report['count'],1202)
        self.assertEqual([x['city'] for x in self.report['top']],['Kobe','Osaka','Kyoto','Praia','Reykjavik','Nagoya','Glasgow','Belfast','Edinburgh','Dublin'])
        self.assertEqual([round(x['score'],2) for x in self.report['top']],[49.92,49.31,48.36,45.77,45.27,39.83,39.23,38.09,37.40,37.00])
    def test_highlights(self):
        self.assertEqual({k:v['city'] for k,v in self.report['highlights'].items()},{'home':'Honiara','career':'Kobe','love':'Chihuahua','peace':'Honiara','growth':'Praia','purpose':'Beira'})
        self.assertEqual(self.report['neutral_top'][0]['city'],'Honiara')
    def test_geometry(self):
        self.assertEqual(len(self.report['lines']),40)
        self.assertAlmostEqual(self.report['planets'][0]['mc'],135.05,places=2)
    def test_personalization(self):
        self.assertEqual(category_weights(['A','B','D'],'personalized'),category_weights([], 'original'))
        self.assertNotEqual(category_weights(['C','F'],'personalized'),category_weights([], 'original'))
        self.assertAlmostEqual(sum(category_weights(['C','F'],'personalized').values()),1)
    def test_other_birth(self):
        result=calculate(datetime(1998,1,1,12,tzinfo=timezone.utc),['C','F'])
        self.assertNotEqual(result['planets'],self.report['planets'])
        self.assertNotEqual(result['top'],self.report['top'])

if __name__=='__main__':unittest.main()
